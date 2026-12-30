#if UNITY_EDITOR
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.UI;

/// <summary>
/// Creates a ready-to-play greybox arena for the first CUBEX test.
/// Run from Unity: CUBEX > Build Prototype Scene.
/// </summary>
public static class CubexSceneBuilder
{
    [MenuItem("CUBEX/Build Prototype Scene")]
    public static void Build()
    {
        if (!EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo())
            return;

        Scene scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

        Material floorMat = MakeMaterial("Arena Floor", new Color(0.055f, 0.075f, 0.12f));
        Material wallMat = MakeMaterial("Arena Walls", new Color(0.12f, 0.19f, 0.29f));
        Material coverMat = MakeMaterial("Cover", new Color(0.18f, 0.27f, 0.38f));
        Material cyanMat = MakeMaterial("Cyan", new Color(0.05f, 0.85f, 1f));
        Material orangeMat = MakeMaterial("Orange", new Color(1f, 0.42f, 0.08f));
        Material greenMat = MakeMaterial("Bonus Green", new Color(0.25f, 1f, 0.42f));

        CreateBlock("Arena Floor", new Vector3(0, -0.5f, 0), new Vector3(30, 1, 30), floorMat);
        CreateBlock("North Wall", new Vector3(0, 2, 15), new Vector3(30, 4, 1), wallMat);
        CreateBlock("South Wall", new Vector3(0, 2, -15), new Vector3(30, 4, 1), wallMat);
        CreateBlock("East Wall", new Vector3(15, 2, 0), new Vector3(1, 4, 30), wallMat);
        CreateBlock("West Wall", new Vector3(-15, 2, 0), new Vector3(1, 4, 30), wallMat);

        // Symmetric low cover and a raised central platform.
        CreateBlock("Central Platform", new Vector3(0, 0.25f, 0), new Vector3(5, 0.5f, 5), cyanMat);
        CreateBlock("Cover NE", new Vector3(7, 0.8f, 7), new Vector3(3, 1.6f, 2), coverMat);
        CreateBlock("Cover NW", new Vector3(-7, 0.8f, 7), new Vector3(3, 1.6f, 2), coverMat);
        CreateBlock("Cover SE", new Vector3(7, 0.8f, -7), new Vector3(3, 1.6f, 2), coverMat);
        CreateBlock("Cover SW", new Vector3(-7, 0.8f, -7), new Vector3(3, 1.6f, 2), coverMat);
        CreateBlock("Side Pillar East", new Vector3(11, 1.5f, 0), new Vector3(1.5f, 3, 4), orangeMat);
        CreateBlock("Side Pillar West", new Vector3(-11, 1.5f, 0), new Vector3(1.5f, 3, 4), orangeMat);

        GameObject player = new GameObject("Player");
        player.tag = "Player";
        player.transform.position = new Vector3(0, 0.15f, -11);
        CharacterController cc = player.AddComponent<CharacterController>();
        cc.height = 1.8f;
        cc.radius = 0.38f;
        cc.center = new Vector3(0, 0.9f, 0);
        CubexPlayerController movement = player.AddComponent<CubexPlayerController>();

        GameObject cameraObject = new GameObject("Player Camera");
        cameraObject.transform.SetParent(player.transform);
        cameraObject.transform.localPosition = new Vector3(0, 1.55f, 0);
        Camera camera = cameraObject.AddComponent<Camera>();
        camera.tag = "MainCamera";
        camera.fieldOfView = 78f;
        cameraObject.AddComponent<AudioListener>();
        movement.SendMessage("SetCursorLocked", true, SendMessageOptions.DontRequireReceiver);
        SerializedObject movementSO = new SerializedObject(movement);
        movementSO.FindProperty("cameraPivot").objectReferenceValue = cameraObject.transform;
        movementSO.ApplyModifiedProperties();

        CubexToyBlaster blaster = cameraObject.AddComponent<CubexToyBlaster>();
        SerializedObject blasterSO = new SerializedObject(blaster);
        blasterSO.FindProperty("aimCamera").objectReferenceValue = camera;
        blasterSO.ApplyModifiedProperties();

        GameObject manager = new GameObject("CUBEX Round Manager");
        manager.AddComponent<CubexRoundManager>();

        CreateTarget("Target Cyan A", new Vector3(-4, 1, 2), cyanMat);
        CreateTarget("Target Orange B", new Vector3(4, 1, 2), orangeMat);
        CreateTarget("Target Cyan C", new Vector3(0, 1, 9), cyanMat);
        CreateTarget("Target Orange D", new Vector3(-9, 1, -2), orangeMat);
        CreateTarget("Target Orange E", new Vector3(9, 1, -2), orangeMat);

        CreatePickup("Speed Bonus", new Vector3(-5, 0.7f, -5), greenMat, CubexBonusPickup.BonusType.Speed);
        CreatePickup("Score Bonus", new Vector3(5, 0.7f, -5), orangeMat, CubexBonusPickup.BonusType.Score);
        CreatePickup("Shield Bonus", new Vector3(0, 0.7f, 6), cyanMat, CubexBonusPickup.BonusType.Shield);

        GameObject lightObject = new GameObject("Arena Light");
        Light light = lightObject.AddComponent<Light>();
        light.type = LightType.Directional;
        light.intensity = 1.15f;
        lightObject.transform.rotation = Quaternion.Euler(50, -30, 0);
        RenderSettings.ambientLight = new Color(0.42f, 0.48f, 0.62f);

        CreateHud();

        string scenePath = "Assets/Scenes/CUBEX_Prototype.unity";
        System.IO.Directory.CreateDirectory("Assets/Scenes");
        EditorSceneManager.SaveScene(scene, scenePath);
        EditorBuildSettings.scenes = new[]
        {
            new EditorBuildSettingsScene(scenePath, true)
        };

        AssetDatabase.SaveAssets();
        Debug.Log("CUBEX prototype scene created. Press Play to test movement, aiming, targets and bonuses.");
        EditorUtility.DisplayDialog("CUBEX", "Prototype scene created! Open Assets/Scenes/CUBEX_Prototype and press Play.\n\nControls: ZQSD/WASD, mouse, Space, left click, Escape.", "Let's play");
    }

    private static Material MakeMaterial(string name, Color color)
    {
        Shader shader = Shader.Find("Standard");
        if (shader == null) shader = Shader.Find("Universal Render Pipeline/Lit");
        Material material = new Material(shader);
        material.name = name;
        material.color = color;
        return material;
    }

    private static GameObject CreateBlock(string name, Vector3 position, Vector3 scale, Material material)
    {
        GameObject block = GameObject.CreatePrimitive(PrimitiveType.Cube);
        block.name = name;
        block.transform.position = position;
        block.transform.localScale = scale;
        block.GetComponent<Renderer>().sharedMaterial = material;
        return block;
    }

    private static void CreateTarget(string name, Vector3 position, Material material)
    {
        GameObject target = GameObject.CreatePrimitive(PrimitiveType.Cube);
        target.name = name;
        target.transform.position = position;
        target.transform.localScale = Vector3.one * 1.15f;
        target.GetComponent<Renderer>().sharedMaterial = material;
        target.AddComponent<CubexCubeTarget>();
    }

    private static void CreatePickup(string name, Vector3 position, Material material, CubexBonusPickup.BonusType type)
    {
        GameObject pickup = GameObject.CreatePrimitive(PrimitiveType.Sphere);
        pickup.name = name;
        pickup.transform.position = position;
        pickup.transform.localScale = Vector3.one * 0.8f;
        pickup.GetComponent<Renderer>().sharedMaterial = material;
        SphereCollider collider = pickup.GetComponent<SphereCollider>();
        collider.isTrigger = true;
        Rigidbody rb = pickup.AddComponent<Rigidbody>();
        rb.isKinematic = true;
        rb.useGravity = false;
        CubexBonusPickup bonus = pickup.AddComponent<CubexBonusPickup>();
        SerializedObject so = new SerializedObject(bonus);
        so.FindProperty("bonusType").enumValueIndex = (int)type;
        so.ApplyModifiedProperties();
    }

    private static void CreateHud()
    {
        GameObject canvasObject = new GameObject("CUBEX HUD");
        Canvas canvas = canvasObject.AddComponent<Canvas>();
        canvas.renderMode = RenderMode.ScreenSpaceOverlay;
        CanvasScaler scaler = canvasObject.AddComponent<CanvasScaler>();
        scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
        scaler.referenceResolution = new Vector2(1920, 1080);
        canvasObject.AddComponent<GraphicRaycaster>();

        CreateText(canvasObject.transform, "CUBEX", new Vector2(0, 0), new Vector2(0, 1), new Vector2(30, -25), 30, TextAnchor.UpperLeft);
        CreateText(canvasObject.transform, "+", Vector2.zero, Vector2.one, Vector2.zero, 28, TextAnchor.MiddleCenter);
        Text score = CreateText(canvasObject.transform, "SCORE  0", new Vector2(1, 1), new Vector2(1, 1), new Vector2(-30, -25), 25, TextAnchor.UpperRight);
        Text timer = CreateText(canvasObject.transform, "TEMPS  120 s", new Vector2(1, 1), new Vector2(1, 1), new Vector2(-30, -65), 22, TextAnchor.UpperRight);

        // Connect HUD fields on the round manager.
        CubexRoundManager manager = Object.FindObjectOfType<CubexRoundManager>();
        SerializedObject managerSO = new SerializedObject(manager);
        managerSO.FindProperty("scoreText").objectReferenceValue = score;
        managerSO.FindProperty("timerText").objectReferenceValue = timer;
        managerSO.ApplyModifiedProperties();
    }

    private static Text CreateText(Transform parent, string value, Vector2 anchorMin, Vector2 anchorMax, Vector2 anchoredPosition, int fontSize, TextAnchor alignment)
    {
        GameObject textObject = new GameObject(value + " Text");
        textObject.transform.SetParent(parent, false);
        RectTransform rect = textObject.AddComponent<RectTransform>();
        rect.anchorMin = anchorMin;
        rect.anchorMax = anchorMax;
        rect.anchoredPosition = anchoredPosition;
        rect.sizeDelta = new Vector2(420, 70);
        Text text = textObject.AddComponent<Text>();
        text.text = value;
        text.font = Resources.GetBuiltinResource<Font>("Arial.ttf");
        text.fontSize = fontSize;
        text.alignment = alignment;
        text.color = Color.white;
        text.raycastTarget = false;
        return text;
    }
}
#endif
