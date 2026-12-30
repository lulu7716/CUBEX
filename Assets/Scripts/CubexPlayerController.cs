using UnityEngine;

/// <summary>
/// Simple first-person controller for the first CUBEX prototype.
/// Requires a CharacterController on the same GameObject.
/// Uses Unity's legacy Input Manager axes (Horizontal, Vertical, Mouse X, Mouse Y).
/// </summary>
[RequireComponent(typeof(CharacterController))]
public sealed class CubexPlayerController : MonoBehaviour
{
    [Header("Movement")]
    [SerializeField] private float walkSpeed = 7f;
    [SerializeField] private float jumpHeight = 1.5f;
    [SerializeField] private float gravity = -22f;

    [Header("Look")]
    [SerializeField] private Transform cameraPivot;
    [SerializeField] private float mouseSensitivity = 2.2f;
    [SerializeField] private float lookLimit = 82f;

    private CharacterController controller;
    private Vector3 verticalVelocity;
    private float cameraPitch;
    private float speedMultiplier = 1f;

    public bool ControlsEnabled { get; set; } = true;

    private void Awake()
    {
        controller = GetComponent<CharacterController>();
        if (cameraPivot == null && Camera.main != null)
            cameraPivot = Camera.main.transform;
    }

    private void Start()
    {
        SetCursorLocked(true);
    }

    private void Update()
    {
        if (!ControlsEnabled)
            return;

        Look();
        Move();
        if (Input.GetKeyDown(KeyCode.Escape))
            SetCursorLocked(Cursor.lockState != CursorLockMode.Locked);
    }

    private void Look()
    {
        if (cameraPivot == null || Cursor.lockState != CursorLockMode.Locked)
            return;

        float yaw = Input.GetAxis("Mouse X") * mouseSensitivity;
        float pitch = Input.GetAxis("Mouse Y") * mouseSensitivity;

        transform.Rotate(Vector3.up * yaw);
        cameraPitch = Mathf.Clamp(cameraPitch - pitch, -lookLimit, lookLimit);
        cameraPivot.localRotation = Quaternion.Euler(cameraPitch, 0f, 0f);
    }

    private void Move()
    {
        float x = Input.GetAxisRaw("Horizontal");
        float z = Input.GetAxisRaw("Vertical");
        Vector3 input = Vector3.ClampMagnitude(new Vector3(x, 0f, z), 1f);
        Vector3 motion = (transform.right * input.x + transform.forward * input.z)
                         * walkSpeed * speedMultiplier;

        if (controller.isGrounded && verticalVelocity.y < 0f)
            verticalVelocity.y = -2f;

        if (controller.isGrounded && Input.GetButtonDown("Jump"))
            verticalVelocity.y = Mathf.Sqrt(jumpHeight * -2f * gravity);

        verticalVelocity.y += gravity * Time.deltaTime;
        controller.Move((motion + verticalVelocity) * Time.deltaTime);
    }

    public void SetSpeedMultiplier(float multiplier)
    {
        speedMultiplier = Mathf.Clamp(multiplier, 0.5f, 2.5f);
    }

    public void SetCursorLocked(bool locked)
    {
        Cursor.lockState = locked ? CursorLockMode.Locked : CursorLockMode.None;
        Cursor.visible = !locked;
    }
}
