using System.Collections;
using UnityEngine;

/// <summary>
/// A friendly target that breaks into a quick cube-scale animation.
/// No blood, realistic injury, or violent effects.
/// </summary>
[RequireComponent(typeof(Collider))]
public sealed class CubexCubeTarget : MonoBehaviour
{
    [SerializeField] private float disappearDuration = 0.22f;
    [SerializeField] private GameObject popEffectPrefab;
    [SerializeField] private AudioClip popClip;

    private bool alreadyPopped;

    public void Pop(int points)
    {
        if (alreadyPopped)
            return;

        alreadyPopped = true;
        CubexRoundManager.Instance?.AddScore(points);

        if (popEffectPrefab != null)
            Instantiate(popEffectPrefab, transform.position, Quaternion.identity);

        if (popClip != null)
            AudioSource.PlayClipAtPoint(popClip, transform.position, 0.45f);

        Collider[] colliders = GetComponentsInChildren<Collider>();
        foreach (Collider item in colliders)
            item.enabled = false;

        Rigidbody body = GetComponent<Rigidbody>();
        if (body != null)
            body.isKinematic = true;

        StartCoroutine(ShrinkAway());
    }

    private IEnumerator ShrinkAway()
    {
        Vector3 startScale = transform.localScale;
        float elapsed = 0f;

        while (elapsed < disappearDuration)
        {
            elapsed += Time.deltaTime;
            float t = Mathf.Clamp01(elapsed / disappearDuration);
            transform.localScale = Vector3.Lerp(startScale, Vector3.zero, t);
            yield return null;
        }

        Destroy(gameObject);
    }
}
