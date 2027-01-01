import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);

  const projectUrl = Deno.env.get("SUPABASE_URL");
  const publishableMap = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}");
  const publishableKey = publishableMap.default ?? Deno.env.get("SUPABASE_ANON_KEY");
  const secretMap = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  const secretKey = secretMap.default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!projectUrl || !publishableKey || !secretKey) {
    return json({ error: "Le service de classement n'est pas encore configuré." }, 503);
  }
  if (req.headers.get("apikey") !== publishableKey) {
    return json({ error: "Clé publique invalide." }, 401);
  }

  let body: { nickname?: unknown; distance?: unknown };
  try {
    const raw = await req.text();
    if (raw.length > 1000) return json({ error: "Requête trop volumineuse." }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Données invalides." }, 400);
  }

  const nickname = typeof body.nickname === "string" ? body.nickname.trim() : "";
  const distance = body.distance;
  if (!/^[A-Za-z0-9_-]{2,16}$/.test(nickname)) {
    return json({ error: "Pseudo invalide (2 à 16 caractères, lettres et chiffres)." }, 400);
  }
  if (!Number.isSafeInteger(distance) || (distance as number) < 1 || (distance as number) > 1000000) {
    return json({ error: "Score invalide." }, 400);
  }

  const ip = req.headers.get("cf-connecting-ip")
    ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? "shared";
  const ipHash = await sha256(`${ip}:${secretKey.slice(-24)}`);
  const apiHeaders = {
    "apikey": secretKey,
    "Content-Type": "application/json",
  };
  const rest = `${projectUrl}/rest/v1`;

  try {
    const limitRead = await fetch(
      `${rest}/moto_rush_score_limits?select=last_submitted_at&ip_hash=eq.${ipHash}&limit=1`,
      { headers: apiHeaders },
    );
    if (!limitRead.ok) throw new Error("Impossible de vérifier la limite.");
    const limits = await limitRead.json();
    const last = limits[0]?.last_submitted_at;
    if (last && Date.now() - new Date(last).getTime() < 8000) {
      return json({ error: "Attends quelques secondes avant de renvoyer un score." }, 429);
    }

    const limitWrite = await fetch(`${rest}/moto_rush_score_limits`, {
      method: "POST",
      headers: { ...apiHeaders, "Prefer": "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ ip_hash: ipHash, last_submitted_at: new Date().toISOString() }),
    });
    if (!limitWrite.ok) throw new Error("Impossible de mettre à jour la limite.");

    const existingRead = await fetch(
      `${rest}/moto_rush_leaderboard?select=distance&nickname=eq.${encodeURIComponent(nickname)}&limit=1`,
      { headers: apiHeaders },
    );
    if (!existingRead.ok) throw new Error("Impossible de lire le classement.");
    const existing = await existingRead.json();
    const previousBest = existing[0]?.distance ?? 0;
    let improved = false;

    if ((distance as number) > previousBest) {
      const save = await fetch(`${rest}/moto_rush_leaderboard?on_conflict=nickname`, {
        method: "POST",
        headers: { ...apiHeaders, "Prefer": "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({
          nickname,
          distance,
          created_at: new Date().toISOString(),
        }),
      });
      if (!save.ok) throw new Error("Impossible d'enregistrer le score.");
      improved = true;
    }

    const topRead = await fetch(
      `${rest}/moto_rush_leaderboard?select=distance&order=distance.desc&limit=1`,
      { headers: apiHeaders },
    );
    if (!topRead.ok) throw new Error("Impossible de lire le record mondial.");
    const top = await topRead.json();

    return json({
      accepted: true,
      improved,
      personalBest: Math.max(previousBest, distance as number),
      worldRecord: top[0]?.distance ?? 0,
    });
  } catch (error) {
    console.error("submit-score failed:", error);
    return json({ error: "Le classement est momentanément indisponible." }, 500);
  }
});
