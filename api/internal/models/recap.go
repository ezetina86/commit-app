package models

type RecapOverview struct {
	TotalCheckIns      int            `json:"total_check_ins"`
	ActiveDays         int            `json:"active_days"`
	TotalHabitsTracked int            `json:"total_habits_tracked"`
	TotalDomainLogs    int            `json:"total_domain_logs"`
	DailyIntensity     map[string]int `json:"daily_intensity"`
}

type RecapRhythm struct {
	PeakMonth         string `json:"peak_month"`
	PeakMonthCount    int    `json:"peak_month_count"`
	PowerWeekday      string `json:"power_weekday"`
	PowerWeekdayCount int    `json:"power_weekday_count"`
	BestSeason        string `json:"best_season"`
	MonthlyCounts     []int  `json:"monthly_counts"`
}

type RecapStreakEntry struct {
	HabitName     string `json:"habit_name"`
	LongestDays   int    `json:"longest_days"`
	MilestoneTier int    `json:"milestone_tier"`
}

type RecapStreaks struct {
	LongestStreak      int                `json:"longest_streak"`
	LongestStreakHabit string             `json:"longest_streak_habit"`
	MilestonesEarned   int                `json:"milestones_earned"`
	TopStreaks         []RecapStreakEntry `json:"top_streaks"`
}

type RecapHabitHighlight struct {
	ID            string   `json:"id"`
	Name          string   `json:"name"`
	MeasureUnit   string   `json:"measure_unit"`
	HabitType     string   `json:"habit_type"`
	DaysLogged    int      `json:"days_logged"`
	TotalVolume   int      `json:"total_volume"`
	LongestStreak int      `json:"longest_streak"`
	Tags          []string `json:"tags"`
	Archived      bool     `json:"archived"`
}

type RecapStepsHighlight struct {
	TotalSteps     int     `json:"total_steps"`
	EstimatedMiles float64 `json:"estimated_miles"`
	EstimatedKm    float64 `json:"estimated_km"`
	BestDaySteps   int     `json:"best_day_steps"`
	BestDayDate    string  `json:"best_day_date"`
	TargetDaysHit  int     `json:"target_days_hit"`
	Target         int     `json:"target"`
	DaysLogged     int     `json:"days_logged"`
	DailyAvg       int     `json:"daily_avg"`
}

type RecapEloPlatform struct {
	Platform      string `json:"platform"`
	PeakRating    int    `json:"peak_rating"`
	LatestRating  int    `json:"latest_rating"`
	NetGain       int    `json:"net_gain"`
	Sessions      int    `json:"sessions"`
	TargetReached bool   `json:"target_reached"`
}

type RecapEloHighlight struct {
	Platforms        []RecapEloPlatform `json:"platforms"`
	BestPeakRating   int                `json:"best_peak_rating"`
	BestPeakPlatform string             `json:"best_peak_platform"`
	TotalSessions    int                `json:"total_sessions"`
	Target           int                `json:"target"`
	TargetReached    bool               `json:"target_reached"`
}

type RecapBodyWin struct {
	Metric    string `json:"metric"`
	Label     string `json:"label"`
	Highlight string `json:"highlight"`
}

type RecapVitalityHighlight struct {
	TotalHealthLogs            int            `json:"total_health_logs"`
	BPOptimalReadings          int            `json:"bp_optimal_readings"`
	BPNormalOrElevatedReadings int            `json:"bp_normal_or_elevated_readings"`
	BPTotalReadings            int            `json:"bp_total_readings"`
	BestBPLabel                string         `json:"best_bp_label"`
	BodyWins                   []RecapBodyWin `json:"body_wins"`
}

type RecapArchetype struct {
	Code     string   `json:"code"`
	Title    string   `json:"title"`
	Subtitle string   `json:"subtitle"`
	Rarity   string   `json:"rarity"`
	Traits   []string `json:"traits"`
}

type RecapAward struct {
	Code   string `json:"code"`
	Title  string `json:"title"`
	Detail string `json:"detail"`
}

type RecapData struct {
	Year           int                     `json:"year"`
	AvailableYears []int                   `json:"available_years"`
	HasData        bool                    `json:"has_data"`
	Overview       RecapOverview           `json:"overview"`
	Rhythm         *RecapRhythm            `json:"rhythm,omitempty"`
	Streaks        *RecapStreaks           `json:"streaks,omitempty"`
	TopHabits      []RecapHabitHighlight   `json:"top_habits"`
	Steps          *RecapStepsHighlight    `json:"steps,omitempty"`
	Elo            *RecapEloHighlight      `json:"elo,omitempty"`
	Vitality       *RecapVitalityHighlight `json:"vitality,omitempty"`
	Archetype      RecapArchetype          `json:"archetype"`
	Awards         []RecapAward            `json:"awards"`
}
