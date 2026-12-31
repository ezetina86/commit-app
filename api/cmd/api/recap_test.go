package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/ezetina/commit/api/internal/models"
)

func addTestSession(t *testing.T) *http.Cookie {
	t.Helper()
	clearSessions()
	token := "test-recap-session"
	sessions.Store(token, time.Now().Add(time.Hour))
	return &http.Cookie{Name: "session", Value: token}
}

func TestRecapEndpoint_Unauthorized(t *testing.T) {
	clearSessions()
	req := httptest.NewRequest(http.MethodGet, "/api/recap?year=2026", nil)
	w := httptest.NewRecorder()

	setupTestRouter(t).ServeHTTP(w, req)

	if w.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401, got %d", w.Code)
	}
}

func TestRecapEndpoint_InvalidYear(t *testing.T) {
	cookie := addTestSession(t)
	router := setupTestRouter(t)

	for _, query := range []string{"?year=abc", "?year=1999", "?year=2101"} {
		req := httptest.NewRequest(http.MethodGet, "/api/recap"+query, nil)
		req.AddCookie(cookie)
		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest {
			t.Fatalf("query %s: expected 400, got %d", query, w.Code)
		}
	}
}

func TestRecapEndpoint_DefaultAndExplicitYear(t *testing.T) {
	cookie := addTestSession(t)
	router := setupTestRouter(t)

	for _, path := range []string{"/api/recap", "/api/recap?year=2026"} {
		req := httptest.NewRequest(http.MethodGet, path, nil)
		req.AddCookie(cookie)
		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)

		if w.Code != http.StatusOK {
			t.Fatalf("path %s: expected 200, got %d", path, w.Code)
		}
		var data models.RecapData
		if err := json.Unmarshal(w.Body.Bytes(), &data); err != nil {
			t.Fatalf("path %s: failed to decode response: %v", path, err)
		}
		if data.Year != 2026 {
			t.Errorf("path %s: expected year 2026, got %d", path, data.Year)
		}
		if data.TopHabits == nil || data.Awards == nil {
			t.Errorf("path %s: expected non-nil slices", path)
		}
	}
}
