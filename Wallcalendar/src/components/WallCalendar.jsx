import React, { useState, useEffect } from "react";
import { addMonths, subMonths } from "date-fns";
import HeroSection from "./HeroSection";
import CalendarGrid from "./CalendarGrid";
import NotesPanel from "./NotesPanel";
import "./WallCalendar.css";

// Unified vibrant palette used across both Light and Dark themes
const UNIFIED_PERIOD_COLORS = [
  "#0ea5e9", // Light Blue
  "#ef4444", // Red
  "#10b981", // Emerald Green
  "#f97316", // Orange
  "#8b5cf6", // Purple
  "#06b6d4", // Cyan
  "#ec4899", // Pink
  "#eab308", // Yellow/Gold
];

const WallCalendar = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Theme State
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("calendarTheme") || "light";
  });

  // Period Selection State
  const [draftPeriod, setDraftPeriod] = useState({ start: null, end: null });
  const [hoverDate, setHoverDate] = useState(null);
  const [activePeriodId, setActivePeriodId] = useState(null);

  // Data State (Periods & Notes)
  const [periods, setPeriods] = useState(() => {
    const saved = localStorage.getItem("calendarPeriods");
    if (saved) {
      return JSON.parse(saved).map((p) => ({
        ...p,
        start: new Date(p.start),
        end: new Date(p.end),
      }));
    }
    return [];
  });

  const [monthNotes, setMonthNotes] = useState(() => {
    return localStorage.getItem("calendarMonthNotes") || "";
  });

  // Auto-save Theme, Periods, and Notes
  useEffect(() => {
    localStorage.setItem("calendarTheme", theme);
    localStorage.setItem("calendarPeriods", JSON.stringify(periods));
    localStorage.setItem("calendarMonthNotes", monthNotes);
  }, [theme, periods, monthNotes]);

  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const createNewPeriod = (start, end) => {
    const newId = Date.now().toString();

    // Always use the unified palette, cycling through the colors
    const colorIndex = periods.length % UNIFIED_PERIOD_COLORS.length;

    const newPeriod = {
      id: newId,
      start: start,
      end: end,
      color: UNIFIED_PERIOD_COLORS[colorIndex],
      notes: "",
    };

    setPeriods([...periods, newPeriod]);
    setDraftPeriod({ start: null, end: null });
    setHoverDate(null);
    setActivePeriodId(newId);
  };

  return (
    <div className="calendar-wrapper" data-theme={theme}>
      <div className="calendar-container">
        <div className="calendar-main">
          <HeroSection
            currentMonth={currentMonth}
            theme={theme}
            setTheme={setTheme}
          />
          <CalendarGrid
            currentMonth={currentMonth}
            periods={periods}
            draftPeriod={draftPeriod}
            setDraftPeriod={setDraftPeriod}
            hoverDate={hoverDate}
            setHoverDate={setHoverDate}
            createNewPeriod={createNewPeriod}
            onNextMonth={handleNextMonth}
            onPrevMonth={handlePrevMonth}
            setActivePeriodId={setActivePeriodId}
          />
        </div>

        <div className="calendar-sidebar">
          <NotesPanel
            monthNotes={monthNotes}
            setMonthNotes={setMonthNotes}
            periods={periods}
            setPeriods={setPeriods}
            activePeriodId={activePeriodId}
            setActivePeriodId={setActivePeriodId}
          />
        </div>
      </div>
    </div>
  );
};

export default WallCalendar;
