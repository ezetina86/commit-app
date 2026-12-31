package service

import (
	"context"
	"fmt"
	"math"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/ezetina/commit/api/internal/models"
)

var monthNames = [12]string{
	"January", "February", "March", "April", "May", "June",
	"July", "August", "September", "October", "November", "December",
}

func round1(v float64) float64 {
	return math.Round(v*10) / 10
}

func parseYearFromDate(dateStr string) (int, bool) {
	if len(dateStr) < 4 {
		return 0, false
	}
	y, err := strconv.Atoi(dateStr[:4])
	if err != nil {
		return 0, false
	}
	return y, true
}

func longestStreakInYear(dates []string) int {
	if len(dates) == 0 {
		return 0
	}
	seen := make(map[string]struct{}, len(dates))
	unique := make([]string, 0, len(dates))
	for _, d := range dates {
		if _, exists := seen[d]; exists {
			continue
		}
		if _, err := time.Parse("2006-01-02", d); err != nil {
			continue
		}
		seen[d] = struct{}{}
		unique = append(unique, d)
	}
	if len(unique) == 0 {
		return 0
	}
	sort.Strings(unique)

	best := 1
	current := 1
	prevTime, _ := time.Parse("2006-01-02", unique[0])
	for i := 1; i < len(unique); i++ {
		currTime, _ := time.Parse("2006-01-02", unique[i])
		diff := int(math.Round(currTime.Sub(prevTime).Hours() / 24))
		if diff == 1 {
			current++
			if current > best {
				best = current
			}
		} else {
			current = 1
		}
		prevTime = currTime
	}
	return best
}

func milestoneTier(days int) int {
	if days >= 100 {
		return 100
	}
	if days >= 30 {
		return 30
	}
	if days >= 7 {
		return 7
	}
	return 0
}

func countMilestones(days int) int {
	count := 0
	if days >= 7 {
		count++
	}
	if days >= 30 {
		count++
	}
	if days >= 100 {
		count++
	}
	return count
}

func seasonForMonth(monthIndex int) string {
	switch monthIndex {
	case 11, 0, 1:
		return "Winter"
	case 2, 3, 4:
		return "Spring"
	case 5, 6, 7:
		return "Summer"
	default:
		return "Autumn"
	}
}

func determineArchetype(data *models.RecapData) models.RecapArchetype {
	if !data.HasData {
		return models.RecapArchetype{
			Code:     "THE_STEADY_SIGNAL",
			Title:    "The Fresh Canvas",
			Subtitle: "Every enduring system begins with a single deliberate signal.",
			Rarity:   "GENESIS EDITION",
			Traits:   []string{"Ready", "Intentional", "Unwritten"},
		}
	}

	longestStreak := 0
	if data.Streaks != nil {
		longestStreak = data.Streaks.LongestStreak
	}
	domainsActive := 0
	if data.Overview.TotalHabitsTracked > 0 {
		domainsActive++
	}
	if data.Steps != nil {
		domainsActive++
	}
	if data.Elo != nil {
		domainsActive++
	}
	if data.Vitality != nil {
		domainsActive++
	}

	if longestStreak >= 30 && data.Overview.ActiveDays >= 60 {
		return models.RecapArchetype{
			Code:     "THE_RELENTLESS",
			Title:    "The Relentless",
			Subtitle: "Momentum became your default operating state across the entire year.",
			Rarity:   "LEGENDARY // TOP 1%",
			Traits:   []string{"Unbreakable", "Disciplined", "Compounder"},
		}
	}
	if data.Steps != nil && data.Steps.TotalSteps >= 500000 {
		return models.RecapArchetype{
			Code:     "THE_VELOCITY_ENGINE",
			Title:    "The Velocity Engine",
			Subtitle: "You turned daily movement into measurable forward distance.",
			Rarity:   "EPIC // KINETIC",
			Traits:   []string{"High-Output", "Mobile", "Driven"},
		}
	}
	if data.Elo != nil && (data.Elo.TargetReached || data.Elo.TotalSessions >= 10) {
		return models.RecapArchetype{
			Code:     "THE_STRATEGIST",
			Title:    "The Strategist",
			Subtitle: "Sharp pattern recognition and calculated growth defined your year.",
			Rarity:   "EPIC // TACTICAL",
			Traits:   []string{"Analytical", "Patient", "Sharp"},
		}
	}
	if data.Vitality != nil && (data.Vitality.BPOptimalReadings >= 5 || len(data.Vitality.BodyWins) >= 2) {
		return models.RecapArchetype{
			Code:     "THE_VITALIST",
			Title:    "The Vitalist",
			Subtitle: "You engineered measurable strength, balance, and longevity.",
			Rarity:   "RARE // BIOMETRIC",
			Traits:   []string{"Balanced", "Measured", "Resilient"},
		}
	}
	if domainsActive >= 3 {
		return models.RecapArchetype{
			Code:     "THE_ARCHITECT",
			Title:    "The Architect",
			Subtitle: "Multiple systems working in concert to elevate every dimension.",
			Rarity:   "EPIC // MULTI-SYSTEM",
			Traits:   []string{"Systematic", "Versatile", "Focused"},
		}
	}
	return models.RecapArchetype{
		Code:     "THE_STEADY_SIGNAL",
		Title:    "The Steady Signal",
		Subtitle: "Clean execution and quiet consistency built real momentum.",
		Rarity:   "RARE // SIGNAL",
		Traits:   []string{"Consistent", "Grounded", "Reliable"},
	}
}

func buildAwards(data *models.RecapData) []models.RecapAward {
	awards := make([]models.RecapAward, 0, 4)
	add := func(code, title, detail string) {
		if len(awards) < 4 {
			awards = append(awards, models.RecapAward{Code: code, Title: title, Detail: detail})
		}
	}

	if data.Streaks != nil && data.Streaks.LongestStreak >= 100 {
		add("CENTURION", "Centurion", fmt.Sprintf("%d-day peak streak logged", data.Streaks.LongestStreak))
	} else if data.Streaks != nil && data.Streaks.LongestStreak >= 30 {
		add("STREAK_FORGER", "Streak Forger", fmt.Sprintf("%d-day unbroken run", data.Streaks.LongestStreak))
	}

	if data.Steps != nil && data.Steps.TotalSteps >= 100000 {
		add("MARATHON_WALKER", "Distance Builder", fmt.Sprintf("%.1f mi moved", data.Steps.EstimatedMiles))
	}

	if data.Elo != nil {
		bestGain := 0
		for _, p := range data.Elo.Platforms {
			if p.NetGain > bestGain {
				bestGain = p.NetGain
			}
		}
		if bestGain > 0 {
			add("ELO_CLIMBER", "Rating Climber", fmt.Sprintf("+%d ELO gained", bestGain))
		} else if data.Elo.TargetReached {
			add("TARGET_LOCKED", "Target Locked", fmt.Sprintf("Reached %d peak rating", data.Elo.BestPeakRating))
		}
	}

	domains := 0
	if data.Overview.TotalHabitsTracked > 0 {
		domains++
	}
	if data.Steps != nil {
		domains++
	}
	if data.Elo != nil {
		domains++
	}
	if data.Vitality != nil {
		domains++
	}
	if domains >= 3 {
		add("MULTI_DOMAIN", "Multi-Domain Master", fmt.Sprintf("%d active tracking systems", domains))
	}

	if data.Overview.ActiveDays >= 30 {
		add("CONSISTENCY_ENGINE", "Consistency Engine", fmt.Sprintf("%d active days logged", data.Overview.ActiveDays))
	}

	if data.HasData && len(awards) == 0 {
		add("SYSTEM_INITIALIZED", "Signal Locked", fmt.Sprintf("%d total logs recorded", data.Overview.TotalDomainLogs))
	}

	return awards
}

func (s *HabitService) GenerateRecap(ctx context.Context, year int) (*models.RecapData, error) {
	habits, err := s.ListHabits(ctx, true)
	if err != nil {
		return nil, err
	}
	stepsReadings, err := s.repo.ListStepsReadings(ctx)
	if err != nil {
		return nil, err
	}
	eloReadings, err := s.repo.ListEloReadings(ctx)
	if err != nil {
		return nil, err
	}
	bpReadings, err := s.repo.ListBPReadings(ctx)
	if err != nil {
		return nil, err
	}
	weightReadings, err := s.repo.ListWeightReadings(ctx)
	if err != nil {
		return nil, err
	}
	circReadings, err := s.repo.ListCircumferenceReadings(ctx)
	if err != nil {
		return nil, err
	}
	bodyFatReadings, err := s.repo.ListBodyFatReadings(ctx)
	if err != nil {
		return nil, err
	}

	stepsTarget := 15000
	if val, sErr := s.repo.GetSetting(ctx, "steps_target"); sErr == nil {
		if n, parseErr := strconv.Atoi(val); parseErr == nil && n > 0 {
			stepsTarget = n
		}
	}
	eloTarget := 800
	if val, sErr := s.repo.GetSetting(ctx, "elo_target"); sErr == nil {
		if n, parseErr := strconv.Atoi(val); parseErr == nil && n > 0 {
			eloTarget = n
		}
	}

	yearPrefix := fmt.Sprintf("%04d-", year)
	yearSet := map[int]bool{year: true}
	dailyIntensity := make(map[string]int)

	// 1. Habits
	totalCheckIns := 0
	totalHabitsTracked := 0
	habitHighlights := make([]models.RecapHabitHighlight, 0)

	for _, h := range habits {
		daySet := make(map[string]struct{})
		dayList := make([]string, 0)
		totalVol := 0

		for _, c := range h.Completions {
			if c.Value <= 0 {
				continue
			}
			if y, ok := parseYearFromDate(c.Date); ok {
				yearSet[y] = true
			}
			if !strings.HasPrefix(c.Date, yearPrefix) {
				continue
			}
			totalCheckIns++
			dailyIntensity[c.Date]++
			if _, exists := daySet[c.Date]; !exists {
				daySet[c.Date] = struct{}{}
				dayList = append(dayList, c.Date)
			}
			if h.HabitType == "boolean" {
				totalVol++
			} else {
				totalVol += c.Value
			}
		}

		if len(dayList) > 0 {
			totalHabitsTracked++
			tags := h.Tags
			if tags == nil {
				tags = []string{}
			}
			habitHighlights = append(habitHighlights, models.RecapHabitHighlight{
				ID:            h.ID,
				Name:          h.Name,
				MeasureUnit:   h.MeasureUnit,
				HabitType:     h.HabitType,
				DaysLogged:    len(dayList),
				TotalVolume:   totalVol,
				LongestStreak: longestStreakInYear(dayList),
				Tags:          tags,
				Archived:      h.Archived,
			})
		}
	}

	sort.Slice(habitHighlights, func(i, j int) bool {
		if habitHighlights[i].DaysLogged != habitHighlights[j].DaysLogged {
			return habitHighlights[i].DaysLogged > habitHighlights[j].DaysLogged
		}
		if habitHighlights[i].TotalVolume != habitHighlights[j].TotalVolume {
			return habitHighlights[i].TotalVolume > habitHighlights[j].TotalVolume
		}
		return habitHighlights[i].Name < habitHighlights[j].Name
	})

	topHabits := habitHighlights
	if len(topHabits) > 5 {
		topHabits = topHabits[:5]
	}

	var streaks *models.RecapStreaks
	if len(habitHighlights) > 0 {
		sortedByStreak := make([]models.RecapHabitHighlight, len(habitHighlights))
		copy(sortedByStreak, habitHighlights)
		sort.Slice(sortedByStreak, func(i, j int) bool {
			if sortedByStreak[i].LongestStreak != sortedByStreak[j].LongestStreak {
				return sortedByStreak[i].LongestStreak > sortedByStreak[j].LongestStreak
			}
			return sortedByStreak[i].Name < sortedByStreak[j].Name
		})

		milestonesEarned := 0
		for _, hh := range habitHighlights {
			milestonesEarned += countMilestones(hh.LongestStreak)
		}

		topStreaks := make([]models.RecapStreakEntry, 0, 3)
		for _, hh := range sortedByStreak {
			if hh.LongestStreak <= 0 || len(topStreaks) >= 3 {
				continue
			}
			topStreaks = append(topStreaks, models.RecapStreakEntry{
				HabitName:     hh.Name,
				LongestDays:   hh.LongestStreak,
				MilestoneTier: milestoneTier(hh.LongestStreak),
			})
		}

		if len(topStreaks) > 0 {
			streaks = &models.RecapStreaks{
				LongestStreak:      topStreaks[0].LongestDays,
				LongestStreakHabit: topStreaks[0].HabitName,
				MilestonesEarned:   milestonesEarned,
				TopStreaks:         topStreaks,
			}
		}
	}

	// 2. Steps
	totalSteps := 0
	bestDaySteps := 0
	bestDayDate := ""
	targetDaysHit := 0
	stepsDays := make(map[string]struct{})
	stepsCount := 0

	for _, r := range stepsReadings {
		t := r.RecordedAt.UTC()
		yearSet[t.Year()] = true
		if t.Year() != year || r.Steps <= 0 {
			continue
		}
		dateKey := t.Format("2006-01-02")
		dailyIntensity[dateKey]++
		stepsDays[dateKey] = struct{}{}
		stepsCount++
		totalSteps += r.Steps
		if r.Steps > bestDaySteps {
			bestDaySteps = r.Steps
			bestDayDate = dateKey
		}
		if r.Steps >= stepsTarget {
			targetDaysHit++
		}
	}

	var steps *models.RecapStepsHighlight
	if stepsCount > 0 {
		miles := round1(float64(totalSteps) / 2112.0)
		km := round1(miles * 1.60934)
		daysLogged := len(stepsDays)
		dailyAvg := totalSteps / daysLogged
		steps = &models.RecapStepsHighlight{
			TotalSteps:     totalSteps,
			EstimatedMiles: miles,
			EstimatedKm:    km,
			BestDaySteps:   bestDaySteps,
			BestDayDate:    bestDayDate,
			TargetDaysHit:  targetDaysHit,
			Target:         stepsTarget,
			DaysLogged:     daysLogged,
			DailyAvg:       dailyAvg,
		}
	}

	// 3. ELO
	eloByPlatform := make(map[string][]*models.EloReading)
	for _, r := range eloReadings {
		t := r.RecordedAt.UTC()
		yearSet[t.Year()] = true
		if t.Year() != year {
			continue
		}
		dateKey := t.Format("2006-01-02")
		dailyIntensity[dateKey]++
		eloByPlatform[r.Platform] = append(eloByPlatform[r.Platform], r)
	}

	var elo *models.RecapEloHighlight
	if len(eloByPlatform) > 0 {
		platformKeys := make([]string, 0, len(eloByPlatform))
		for p := range eloByPlatform {
			platformKeys = append(platformKeys, p)
		}
		sort.Strings(platformKeys)

		platforms := make([]models.RecapEloPlatform, 0, len(platformKeys))
		bestPeak := 0
		bestPlatform := ""
		totalSessions := 0
		anyTargetReached := false

		for _, p := range platformKeys {
			list := eloByPlatform[p]
			sort.Slice(list, func(i, j int) bool {
				return list[i].RecordedAt.Before(list[j].RecordedAt)
			})
			peak := list[0].Rating
			for _, item := range list {
				if item.Rating > peak {
					peak = item.Rating
				}
			}
			first := list[0].Rating
			latest := list[len(list)-1].Rating
			netGain := latest - first
			if netGain < 0 {
				netGain = 0
			}
			targetReached := peak >= eloTarget
			if targetReached {
				anyTargetReached = true
			}
			if peak > bestPeak {
				bestPeak = peak
				bestPlatform = p
			}
			totalSessions += len(list)
			platforms = append(platforms, models.RecapEloPlatform{
				Platform:      p,
				PeakRating:    peak,
				LatestRating:  latest,
				NetGain:       netGain,
				Sessions:      len(list),
				TargetReached: targetReached,
			})
		}

		elo = &models.RecapEloHighlight{
			Platforms:        platforms,
			BestPeakRating:   bestPeak,
			BestPeakPlatform: bestPlatform,
			TotalSessions:    totalSessions,
			Target:           eloTarget,
			TargetReached:    anyTargetReached,
		}
	}

	// 4. Vitality (BP + Body Composition — strictly positive-only)
	bpCount := 0
	bpOptimal := 0
	bpNormalOrElevated := 0
	bestBPSys := math.MaxInt
	bestBPLabel := ""

	for _, r := range bpReadings {
		t := r.RecordedAt.UTC()
		yearSet[t.Year()] = true
		if t.Year() != year {
			continue
		}
		dateKey := t.Format("2006-01-02")
		dailyIntensity[dateKey]++
		bpCount++
		if r.Systolic < 120 && r.Diastolic < 80 {
			bpOptimal++
		}
		if r.Systolic < 130 && r.Diastolic < 80 {
			bpNormalOrElevated++
		}
		if r.Systolic < 130 && r.Diastolic < 85 && r.Systolic < bestBPSys {
			bestBPSys = r.Systolic
			bestBPLabel = fmt.Sprintf("%d/%d", r.Systolic, r.Diastolic)
		}
	}

	weightsInYear := make([]*models.WeightReading, 0)
	for _, r := range weightReadings {
		t := r.RecordedAt.UTC()
		yearSet[t.Year()] = true
		if t.Year() != year {
			continue
		}
		dailyIntensity[t.Format("2006-01-02")]++
		weightsInYear = append(weightsInYear, r)
	}

	circsInYear := make([]*models.CircumferenceReading, 0)
	for _, r := range circReadings {
		t := r.RecordedAt.UTC()
		yearSet[t.Year()] = true
		if t.Year() != year {
			continue
		}
		dailyIntensity[t.Format("2006-01-02")]++
		circsInYear = append(circsInYear, r)
	}

	bodyFatsInYear := make([]*models.BodyFatReading, 0)
	for _, r := range bodyFatReadings {
		t := r.RecordedAt.UTC()
		yearSet[t.Year()] = true
		if t.Year() != year {
			continue
		}
		dailyIntensity[t.Format("2006-01-02")]++
		bodyFatsInYear = append(bodyFatsInYear, r)
	}

	totalHealthLogs := bpCount + len(weightsInYear) + len(circsInYear) + len(bodyFatsInYear)
	var vitality *models.RecapVitalityHighlight
	if totalHealthLogs > 0 {
		bodyWins := make([]models.RecapBodyWin, 0)

		if len(weightsInYear) >= 2 {
			sort.Slice(weightsInYear, func(i, j int) bool {
				return weightsInYear[i].RecordedAt.Before(weightsInYear[j].RecordedAt)
			})
			diff := weightsInYear[0].Weight - weightsInYear[len(weightsInYear)-1].Weight
			if diff >= 0.5 {
				bodyWins = append(bodyWins, models.RecapBodyWin{
					Metric:    "weight",
					Label:     "Weight Progress",
					Highlight: fmt.Sprintf("-%.1f lbs", diff),
				})
			}
		}

		if len(bodyFatsInYear) >= 2 {
			sort.Slice(bodyFatsInYear, func(i, j int) bool {
				return bodyFatsInYear[i].RecordedAt.Before(bodyFatsInYear[j].RecordedAt)
			})
			diff := bodyFatsInYear[0].BodyFatPct - bodyFatsInYear[len(bodyFatsInYear)-1].BodyFatPct
			if diff >= 0.2 {
				bodyWins = append(bodyWins, models.RecapBodyWin{
					Metric:    "body_fat",
					Label:     "Body Fat Reduction",
					Highlight: fmt.Sprintf("-%.1f%%", diff),
				})
			}
		}

		if len(circsInYear) >= 2 {
			sort.Slice(circsInYear, func(i, j int) bool {
				return circsInYear[i].RecordedAt.Before(circsInYear[j].RecordedAt)
			})
			first := circsInYear[0]
			latest := circsInYear[len(circsInYear)-1]

			if first.Abdomen > 0 && latest.Abdomen > 0 && (first.Abdomen-latest.Abdomen) >= 0.2 {
				bodyWins = append(bodyWins, models.RecapBodyWin{
					Metric:    "abdomen",
					Label:     "Waist Trim",
					Highlight: fmt.Sprintf("-%.1f cm", first.Abdomen-latest.Abdomen),
				})
			}
			if first.Biceps > 0 && latest.Biceps > 0 && (latest.Biceps-first.Biceps) >= 0.2 {
				bodyWins = append(bodyWins, models.RecapBodyWin{
					Metric:    "biceps",
					Label:     "Bicep Growth",
					Highlight: fmt.Sprintf("+%.1f cm", latest.Biceps-first.Biceps),
				})
			}
			if first.Quads > 0 && latest.Quads > 0 && (latest.Quads-first.Quads) >= 0.2 {
				bodyWins = append(bodyWins, models.RecapBodyWin{
					Metric:    "quads",
					Label:     "Quad Growth",
					Highlight: fmt.Sprintf("+%.1f cm", latest.Quads-first.Quads),
				})
			}
			if first.Chest > 0 && latest.Chest > 0 && (latest.Chest-first.Chest) >= 0.2 {
				bodyWins = append(bodyWins, models.RecapBodyWin{
					Metric:    "chest",
					Label:     "Chest Growth",
					Highlight: fmt.Sprintf("+%.1f cm", latest.Chest-first.Chest),
				})
			}
		}

		vitality = &models.RecapVitalityHighlight{
			TotalHealthLogs:            totalHealthLogs,
			BPOptimalReadings:          bpOptimal,
			BPNormalOrElevatedReadings: bpNormalOrElevated,
			BPTotalReadings:            bpCount,
			BestBPLabel:                bestBPLabel,
			BodyWins:                   bodyWins,
		}
	}

	// 5. Totals & Rhythm
	totalDomainLogs := 0
	for _, count := range dailyIntensity {
		totalDomainLogs += count
	}
	hasData := totalDomainLogs > 0

	var rhythm *models.RecapRhythm
	if hasData {
		monthlyCounts := make([]int, 12)
		weekdayCounts := make(map[time.Weekday]int)
		seasonCounts := make(map[string]int)

		for dateStr, count := range dailyIntensity {
			t, parseErr := time.Parse("2006-01-02", dateStr)
			if parseErr != nil {
				continue
			}
			mIdx := int(t.Month()) - 1
			monthlyCounts[mIdx] += count
			weekdayCounts[t.Weekday()] += count
			seasonCounts[seasonForMonth(mIdx)] += count
		}

		peakMonthIdx := 0
		peakMonthCount := monthlyCounts[0]
		for i := 1; i < 12; i++ {
			if monthlyCounts[i] > peakMonthCount {
				peakMonthCount = monthlyCounts[i]
				peakMonthIdx = i
			}
		}

		powerWeekday := time.Monday
		powerWeekdayCount := -1
		for d := time.Sunday; d <= time.Saturday; d++ {
			if weekdayCounts[d] > powerWeekdayCount {
				powerWeekdayCount = weekdayCounts[d]
				powerWeekday = d
			}
		}

		bestSeason := "Spring"
		bestSeasonCount := -1
		for _, sz := range []string{"Winter", "Spring", "Summer", "Autumn"} {
			if seasonCounts[sz] > bestSeasonCount {
				bestSeasonCount = seasonCounts[sz]
				bestSeason = sz
			}
		}

		rhythm = &models.RecapRhythm{
			PeakMonth:         monthNames[peakMonthIdx],
			PeakMonthCount:    peakMonthCount,
			PowerWeekday:      powerWeekday.String(),
			PowerWeekdayCount: powerWeekdayCount,
			BestSeason:        bestSeason,
			MonthlyCounts:     monthlyCounts,
		}
	}

	availableYears := make([]int, 0, len(yearSet))
	for y := range yearSet {
		availableYears = append(availableYears, y)
	}
	sort.Sort(sort.Reverse(sort.IntSlice(availableYears)))

	data := &models.RecapData{
		Year:           year,
		AvailableYears: availableYears,
		HasData:        hasData,
		Overview: models.RecapOverview{
			TotalCheckIns:      totalCheckIns,
			ActiveDays:         len(dailyIntensity),
			TotalHabitsTracked: totalHabitsTracked,
			TotalDomainLogs:    totalDomainLogs,
			DailyIntensity:     dailyIntensity,
		},
		Rhythm:    rhythm,
		Streaks:   streaks,
		TopHabits: topHabits,
		Steps:     steps,
		Elo:       elo,
		Vitality:  vitality,
	}

	data.Archetype = determineArchetype(data)
	data.Awards = buildAwards(data)

	return data, nil
}
