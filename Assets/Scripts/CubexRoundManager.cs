using UnityEngine;
using UnityEngine.Events;
using UnityEngine.UI;

/// <summary>
/// Lightweight single-player round manager for the first playable prototype.
/// Multiplayer synchronization will be added in a later milestone.
/// </summary>
public sealed class CubexRoundManager : MonoBehaviour
{
    public static CubexRoundManager Instance { get; private set; }

    [Header("Round")]
    [SerializeField] private float roundLengthSeconds = 120f;
    [SerializeField] private int startingScore = 0;

    [Header("Optional UI")]
    [SerializeField] private Text scoreText;
    [SerializeField] private Text timerText;
    [SerializeField] private GameObject roundOverPanel;

    [Header("Events")]
    public UnityEvent onRoundStarted;
    public UnityEvent onRoundEnded;
    public UnityEvent<int> onScoreChanged;

    public int Score { get; private set; }
    public bool RoundRunning { get; private set; }
    public bool ShieldActive { get; private set; }

    private float timeRemaining;
    private float shieldEndsAt;

    private void Awake()
    {
        if (Instance != null && Instance != this)
        {
            Destroy(gameObject);
            return;
        }

        Instance = this;
        Score = startingScore;
        timeRemaining = roundLengthSeconds;
    }

    private void Start()
    {
        if (roundOverPanel != null)
            roundOverPanel.SetActive(false);

        StartRound();
        RefreshUI();
    }

    private void Update()
    {
        if (!RoundRunning)
            return;

        timeRemaining = Mathf.Max(0f, timeRemaining - Time.deltaTime);
        if (ShieldActive && Time.time >= shieldEndsAt)
            ShieldActive = false;

        RefreshUI();

        if (timeRemaining <= 0f)
            EndRound();
    }

    public void StartRound()
    {
        Score = startingScore;
        timeRemaining = roundLengthSeconds;
        RoundRunning = true;
        ShieldActive = false;

        if (roundOverPanel != null)
            roundOverPanel.SetActive(false);

        onRoundStarted?.Invoke();
        onScoreChanged?.Invoke(Score);
        RefreshUI();
    }

    public void AddScore(int amount)
    {
        if (!RoundRunning || amount <= 0)
            return;

        Score += amount;
        onScoreChanged?.Invoke(Score);
        RefreshUI();
    }

    public void GrantShield(float seconds)
    {
        if (!RoundRunning)
            return;

        ShieldActive = true;
        shieldEndsAt = Mathf.Max(shieldEndsAt, Time.time + Mathf.Max(0f, seconds));
    }

    private void EndRound()
    {
        if (!RoundRunning)
            return;

        RoundRunning = false;
        ShieldActive = false;

        if (roundOverPanel != null)
            roundOverPanel.SetActive(true);

        onRoundEnded?.Invoke();
    }

    private void RefreshUI()
    {
        if (scoreText != null)
            scoreText.text = "SCORE  " + Score;

        if (timerText != null)
            timerText.text = "TEMPS  " + Mathf.CeilToInt(timeRemaining) + " s";
    }

    private void OnDestroy()
    {
        if (Instance == this)
            Instance = null;
    }
}
