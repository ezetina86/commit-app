package service

import (
	"context"
	"fmt"
	"testing"
	"time"

	"github.com/ezetina/commit/api/internal/models"
)

func dateRange(year int, month time.Month, startDay, count int) []models.CompletionData {
	out := make([]models.CompletionData, 0, count)
	start := time.Date(year, month, startDay, 12, 0, 0, 0, time.UTC)
	for i := 0; i < count; i++ {
		out = append(out, models.CompletionData{
			Date:  start.AddDate(0, 0, i).Format("2006-01-02"),
			Value: 10,
		})
	}
	return out
}

func TestGenerateRecap_FullMultiDomainAndArchivedHabits(t *testing.T) {
	repo := &mockHabitRepository{
		habits: []*models.Habit{
			{ID: "h1", Name: "Read", MeasureUnit: "pages", HabitType: "quantitative", Tags: []string{"growth"}, Archived: false},
			{ID: "h2", Name: "Meditate", MeasureUnit: "", HabitType: "boolean", Tags: []string{"mind"}, Archived: true},
			{ID: "h3", Name: "ZeroOnly", MeasureUnit: "", HabitType: "boolean", Tags: nil, Archived: false},
		},
		completions: map[string][]models.CompletionData{
			"h1": append(dateRange(2026, time.January, 1, 35), models.CompletionData{Date: "2025-12-30", Value: 5}),
			"h2": dateRange(2026, time.March, 1, 10),
			"h3": {{Date: "2026-04-01", Value: 0}},
		},
		stepsReadings: []*models.StepsReading{
			{ID: "s1", Steps: 12000, RecordedAt: time.Date(2026, time.January, 10, 12, 0, 0, 0, time.UTC)},
			{ID: "s2", Steps: 18500, RecordedAt: time.Date(2026, time.May, 2, 12, 0, 0, 0, time.UTC)},
			{ID: "s3", Steps: 9000, RecordedAt: time.Date(2025, time.June, 1, 12, 0, 0, 0, time.UTC)},
		},
		eloReadings: []*models.EloReading{
			{ID: "e1", Platform: "chesscom", Rating: 750, RecordedAt: time.Date(2026, time.February, 1, 12, 0, 0, 0, time.UTC)},
			{ID: "e2", Platform: "chesscom", Rating: 890, RecordedAt: time.Date(2026, time.June, 1, 12, 0, 0, 0, time.UTC)},
			{ID: "e3", Platform: "duolingo", Rating: 500, RecordedAt: time.Date(2026, time.February, 10, 12, 0, 0, 0, time.UTC)},
			{ID: "e4", Platform: "duolingo", Rating: 420, RecordedAt: time.Date(2026, time.July, 10, 12, 0, 0, 0, time.UTC)},
		},
		bpReadings: []*models.BloodPressureReading{
			{ID: "b1", Systolic: 118, Diastolic: 76, RecordedAt: time.Date(2026, time.January, 5, 12, 0, 0, 0, time.UTC)},
			{ID: "b2", Systolic: 125, Diastolic: 78, RecordedAt: time.Date(2026, time.March, 5, 12, 0, 0, 0, time.UTC)},
			{ID: "b3", Systolic: 138, Diastolic: 88, RecordedAt: time.Date(2026, time.April, 5, 12, 0, 0, 0, time.UTC)},
		},
		weightReadings: []*models.WeightReading{
			{ID: "w1", Weight: 190.0, RecordedAt: time.Date(2026, time.January, 1, 12, 0, 0, 0, time.UTC)},
			{ID: "w2", Weight: 178.5, RecordedAt: time.Date(2026, time.August, 1, 12, 0, 0, 0, time.UTC)},
		},
		circumferenceReadings: []*models.CircumferenceReading{
			{ID: "c1", Abdomen: 94.0, Biceps: 34.0, Quads: 56.0, Chest: 98.0, RecordedAt: time.Date(2026, time.January, 2, 12, 0, 0, 0, time.UTC)},
			{ID: "c2", Abdomen: 88.5, Biceps: 35.2, Quads: 58.0, Chest: 100.5, RecordedAt: time.Date(2026, time.August, 2, 12, 0, 0, 0, time.UTC)},
		},
		bodyFatReadings: []*models.BodyFatReading{
			{ID: "bf1", BodyFatPct: 22.0, RecordedAt: time.Date(2026, time.January, 3, 12, 0, 0, 0, time.UTC)},
			{ID: "bf2", BodyFatPct: 18.2, RecordedAt: time.Date(2026, time.August, 3, 12, 0, 0, 0, time.UTC)},
		},
		settings: map[string]string{
			"steps_target": "15000",
			"elo_target":   "800",
		},
	}

	svc := NewHabitService(repo)
	recap, err := svc.GenerateRecap(context.Background(), 2026)
	if err != nil {
		t.Fatalf("GenerateRecap failed: %v", err)
	}

	if !recap.HasData {
		t.Fatal("expected HasData = true")
	}
	if len(recap.AvailableYears) != 2 || recap.AvailableYears[0] != 2026 || recap.AvailableYears[1] != 2025 {
		t.Errorf("unexpected AvailableYears: %v", recap.AvailableYears)
	}
	if recap.Overview.TotalHabitsTracked != 2 {
		t.Errorf("expected 2 habits tracked (including archived, excluding zero-only), got %d", recap.Overview.TotalHabitsTracked)
	}
	if len(recap.TopHabits) != 2 || recap.TopHabits[0].Name != "Read" || !recap.TopHabits[1].Archived {
		t.Errorf("unexpected TopHabits: %+v", recap.TopHabits)
	}
	if recap.Streaks == nil || recap.Streaks.LongestStreak != 35 || recap.Streaks.LongestStreakHabit != "Read" {
		t.Errorf("unexpected Streaks: %+v", recap.Streaks)
	}
	if recap.Steps == nil || recap.Steps.TotalSteps != 30500 || recap.Steps.TargetDaysHit != 1 || recap.Steps.BestDaySteps != 18500 {
		t.Errorf("unexpected Steps: %+v", recap.Steps)
	}
	if recap.Elo == nil || !recap.Elo.TargetReached || recap.Elo.BestPeakRating != 890 || recap.Elo.BestPeakPlatform != "chesscom" {
		t.Errorf("unexpected Elo: %+v", recap.Elo)
	}
	for _, p := range recap.Elo.Platforms {
		if p.Platform == "duolingo" && p.NetGain != 0 {
			t.Errorf("expected duolingo NetGain clamped to 0, got %d", p.NetGain)
		}
		if p.Platform == "chesscom" && p.NetGain != 140 {
			t.Errorf("expected chesscom NetGain = 140, got %d", p.NetGain)
		}
	}
	if recap.Vitality == nil {
		t.Fatal("expected Vitality non-nil")
	}
	if recap.Vitality.BPOptimalReadings != 1 || recap.Vitality.BPNormalOrElevatedReadings != 2 || recap.Vitality.BestBPLabel != "118/76" {
		t.Errorf("unexpected Vitality BP stats: %+v", recap.Vitality)
	}
	if len(recap.Vitality.BodyWins) != 6 {
		t.Errorf("expected 6 positive body wins, got %d: %+v", len(recap.Vitality.BodyWins), recap.Vitality.BodyWins)
	}
	if recap.Rhythm == nil || recap.Rhythm.PeakMonth != "January" {
		t.Errorf("unexpected Rhythm: %+v", recap.Rhythm)
	}
	if len(recap.Awards) == 0 {
		t.Error("expected at least one award")
	}
}

func TestGenerateRecap_PositiveOnlyOmitsUnfavorableDeltas(t *testing.T) {
	repo := &mockHabitRepository{
		weightReadings: []*models.WeightReading{
			{ID: "w1", Weight: 170.0, RecordedAt: time.Date(2026, time.January, 1, 12, 0, 0, 0, time.UTC)},
			{ID: "w2", Weight: 175.0, RecordedAt: time.Date(2026, time.June, 1, 12, 0, 0, 0, time.UTC)},
		},
		bodyFatReadings: []*models.BodyFatReading{
			{ID: "bf1", BodyFatPct: 18.0, RecordedAt: time.Date(2026, time.January, 1, 12, 0, 0, 0, time.UTC)},
			{ID: "bf2", BodyFatPct: 20.0, RecordedAt: time.Date(2026, time.June, 1, 12, 0, 0, 0, time.UTC)},
		},
		circumferenceReadings: []*models.CircumferenceReading{
			{ID: "c1", Abdomen: 85.0, Biceps: 36.0, Quads: 60.0, Chest: 102.0, RecordedAt: time.Date(2026, time.January, 1, 12, 0, 0, 0, time.UTC)},
			{ID: "c2", Abdomen: 88.0, Biceps: 35.0, Quads: 58.0, Chest: 99.0, RecordedAt: time.Date(2026, time.June, 1, 12, 0, 0, 0, time.UTC)},
		},
		eloReadings: []*models.EloReading{
			{ID: "e1", Platform: "chesscom", Rating: 900, RecordedAt: time.Date(2026, time.January, 1, 12, 0, 0, 0, time.UTC)},
			{ID: "e2", Platform: "chesscom", Rating: 840, RecordedAt: time.Date(2026, time.June, 1, 12, 0, 0, 0, time.UTC)},
		},
	}

	svc := NewHabitService(repo)
	recap, err := svc.GenerateRecap(context.Background(), 2026)
	if err != nil {
		t.Fatalf("GenerateRecap failed: %v", err)
	}
	if recap.Vitality == nil || len(recap.Vitality.BodyWins) != 0 {
		t.Errorf("expected zero unfavorable body wins, got %+v", recap.Vitality)
	}
	if recap.Elo == nil || recap.Elo.Platforms[0].NetGain != 0 {
		t.Errorf("expected non-negative ELO net gain, got %+v", recap.Elo)
	}
}

func TestGenerateRecap_EmptyYear(t *testing.T) {
	svc := NewHabitService(&mockHabitRepository{})
	recap, err := svc.GenerateRecap(context.Background(), 2026)
	if err != nil {
		t.Fatalf("GenerateRecap failed: %v", err)
	}
	if recap.HasData {
		t.Error("expected HasData = false")
	}
	if recap.TopHabits == nil || recap.Awards == nil {
		t.Error("expected non-nil slices for empty year")
	}
	if recap.Rhythm != nil || recap.Streaks != nil || recap.Steps != nil || recap.Elo != nil || recap.Vitality != nil {
		t.Error("expected nil domain highlights for empty year")
	}
	if recap.Archetype.Title != "The Fresh Canvas" {
		t.Errorf("unexpected empty archetype: %+v", recap.Archetype)
	}
}

func TestGenerateRecap_ArchetypesAndHelpers(t *testing.T) {
	t.Run("relentless", func(t *testing.T) {
		got := determineArchetype(&models.RecapData{
			HasData:  true,
			Overview: models.RecapOverview{ActiveDays: 70, TotalHabitsTracked: 1},
			Streaks:  &models.RecapStreaks{LongestStreak: 105},
		})
		if got.Code != "THE_RELENTLESS" {
			t.Errorf("got %s, want THE_RELENTLESS", got.Code)
		}
	})

	t.Run("velocity_engine", func(t *testing.T) {
		got := determineArchetype(&models.RecapData{
			HasData:  true,
			Overview: models.RecapOverview{ActiveDays: 40},
			Steps:    &models.RecapStepsHighlight{TotalSteps: 600000},
		})
		if got.Code != "THE_VELOCITY_ENGINE" {
			t.Errorf("got %s, want THE_VELOCITY_ENGINE", got.Code)
		}
	})

	t.Run("strategist", func(t *testing.T) {
		got := determineArchetype(&models.RecapData{
			HasData:  true,
			Overview: models.RecapOverview{ActiveDays: 10},
			Elo:      &models.RecapEloHighlight{TargetReached: true, BestPeakRating: 820},
		})
		if got.Code != "THE_STRATEGIST" {
			t.Errorf("got %s, want THE_STRATEGIST", got.Code)
		}
	})

	t.Run("vitalist", func(t *testing.T) {
		got := determineArchetype(&models.RecapData{
			HasData:  true,
			Overview: models.RecapOverview{ActiveDays: 10},
			Vitality: &models.RecapVitalityHighlight{BPOptimalReadings: 6},
		})
		if got.Code != "THE_VITALIST" {
			t.Errorf("got %s, want THE_VITALIST", got.Code)
		}
	})

	t.Run("architect", func(t *testing.T) {
		got := determineArchetype(&models.RecapData{
			HasData:  true,
			Overview: models.RecapOverview{ActiveDays: 10, TotalHabitsTracked: 1},
			Steps:    &models.RecapStepsHighlight{TotalSteps: 10000},
			Elo:      &models.RecapEloHighlight{TotalSessions: 2},
		})
		if got.Code != "THE_ARCHITECT" {
			t.Errorf("got %s, want THE_ARCHITECT", got.Code)
		}
	})

	t.Run("steady_signal", func(t *testing.T) {
		got := determineArchetype(&models.RecapData{
			HasData:  true,
			Overview: models.RecapOverview{ActiveDays: 3, TotalHabitsTracked: 1, TotalDomainLogs: 3},
		})
		if got.Code != "THE_STEADY_SIGNAL" {
			t.Errorf("got %s, want THE_STEADY_SIGNAL", got.Code)
		}
	})

	t.Run("longestStreakInYear_handles_dups_and_gaps", func(t *testing.T) {
		dates := []string{"2026-01-03", "2026-01-01", "bad-date", "2026-01-02", "2026-01-02", "2026-01-05"}
		if got := longestStreakInYear(dates); got != 3 {
			t.Errorf("longestStreakInYear() = %d, want 3", got)
		}
		if got := longestStreakInYear([]string{"invalid"}); got != 0 {
			t.Errorf("longestStreakInYear(invalid) = %d, want 0", got)
		}
	})

	t.Run("centurion_award_and_tiers", func(t *testing.T) {
		if milestoneTier(120) != 100 || milestoneTier(30) != 30 || milestoneTier(7) != 7 || milestoneTier(3) != 0 {
			t.Error("unexpected milestoneTier result")
		}
		if countMilestones(120) != 3 || countMilestones(30) != 2 || countMilestones(7) != 1 || countMilestones(2) != 0 {
			t.Error("unexpected countMilestones result")
		}
		awards := buildAwards(&models.RecapData{
			HasData:  true,
			Overview: models.RecapOverview{ActiveDays: 110, TotalHabitsTracked: 1, TotalDomainLogs: 110},
			Streaks:  &models.RecapStreaks{LongestStreak: 100},
			Steps:    &models.RecapStepsHighlight{TotalSteps: 200000, EstimatedMiles: 94.7},
			Elo:      &models.RecapEloHighlight{TargetReached: true, BestPeakRating: 850, Platforms: []models.RecapEloPlatform{{NetGain: 50}}},
		})
		if len(awards) != 4 || awards[0].Code != "CENTURION" {
			t.Errorf("unexpected awards: %+v", awards)
		}
	})

	t.Run("top_habits_capped_at_5", func(t *testing.T) {
		habits := make([]*models.Habit, 7)
		comps := make(map[string][]models.CompletionData, 7)
		for i := 0; i < 7; i++ {
			id := fmt.Sprintf("h%d", i)
			habits[i] = &models.Habit{ID: id, Name: fmt.Sprintf("Habit %d", i), HabitType: "boolean"}
			comps[id] = dateRange(2026, time.February, 1, i+1)
		}
		svc := NewHabitService(&mockHabitRepository{habits: habits, completions: comps})
		recap, err := svc.GenerateRecap(context.Background(), 2026)
		if err != nil {
			t.Fatalf("GenerateRecap failed: %v", err)
		}
		if len(recap.TopHabits) != 5 {
			t.Errorf("expected TopHabits capped at 5, got %d", len(recap.TopHabits))
		}
		if recap.Streaks == nil || len(recap.Streaks.TopStreaks) != 3 {
			t.Errorf("expected TopStreaks capped at 3, got %+v", recap.Streaks)
		}
	})
}
