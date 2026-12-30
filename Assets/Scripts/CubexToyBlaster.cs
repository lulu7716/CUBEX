using UnityEngine;

/// <summary>
/// Non-realistic foam-orb blaster. Add to the player camera.
/// Targets must have a CubexCubeTarget component.
/// </summary>
public sealed class CubexToyBlaster : MonoBehaviour
{
    [SerializeField] private Camera aimCamera;
    [SerializeField] private float range = 55f;
    [SerializeField] private float fireCooldown = 0.28f;
    [SerializeField] private int pointsPerTarget = 10;
    [SerializeField] private ParticleSystem muzzleFlash;
    [SerializeField] private AudioSource soundSource;
    [SerializeField] private AudioClip softPopSound;

    private float nextFireTime;

    private void Awake()
    {
        if (aimCamera == null)
            aimCamera = GetComponent<Camera>();
    }

    private void Update()
    {
        if (Input.GetMouseButton(0) && Time.time >= nextFireTime)
        {
            nextFireTime = Time.time + fireCooldown;
            Fire();
        }
    }

    private void Fire()
    {
        if (muzzleFlash != null)
            muzzleFlash.Play();

        if (soundSource != null && softPopSound != null)
            soundSource.PlayOneShot(softPopSound);

        if (aimCamera == null)
            return;

        Ray ray = aimCamera.ViewportPointToRay(new Vector3(0.5f, 0.5f, 0f));
        if (Physics.Raycast(ray, out RaycastHit hit, range))
        {
            CubexCubeTarget target = hit.collider.GetComponentInParent<CubexCubeTarget>();
            if (target != null)
                target.Pop(pointsPerTarget);
        }
    }
}
