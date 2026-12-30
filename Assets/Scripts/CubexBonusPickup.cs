using UnityEngine;

/// <summary>
/// Trigger pickup for temporary speed, shield, or score bonuses.
/// Put this on a trigger collider and assign a player tag of Player.
/// </summary>
public sealed class CubexBonusPickup : MonoBehaviour
{
    public enum BonusType { Speed, Shield, Score }

    [SerializeField] private BonusType bonusType = BonusType.Speed;
    [SerializeField] private float duration = 6f;
    [SerializeField] private float speedMultiplier = 1.45f;
    [SerializeField] private int bonusPoints = 25;
    [SerializeField] private GameObject collectEffectPrefab;

    private void OnTriggerEnter(Collider other)
    {
        CubexPlayerController player = other.GetComponentInParent<CubexPlayerController>();
        if (player == null)
            return;

        switch (bonusType)
        {
            case BonusType.Speed:
                player.StartCoroutine(TemporarySpeed(player));
                break;
            case BonusType.Shield:
                CubexRoundManager.Instance?.GrantShield(duration);
                break;
            case BonusType.Score:
                CubexRoundManager.Instance?.AddScore(bonusPoints);
                break;
        }

        if (collectEffectPrefab != null)
            Instantiate(collectEffectPrefab, transform.position, Quaternion.identity);

        Destroy(gameObject);
    }

    private System.Collections.IEnumerator TemporarySpeed(CubexPlayerController player)
    {
        player.SetSpeedMultiplier(speedMultiplier);
        yield return new WaitForSeconds(duration);
        if (player != null)
            player.SetSpeedMultiplier(1f);
    }
}
