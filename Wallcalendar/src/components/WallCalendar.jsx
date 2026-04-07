import React, { useState, useEffect } from "react";
import { addMonths, subMonths } from "date-fns";
import HeroSection from "./HeroSection";
import CalendarGrid from "./CalendarGrid";
import NotesPanel from "./NotesPanel";
import "./WallCalendar.css";

// Two distinct palettes so periods always look great on their respective backgrounds
const LIGHT_PERIOD_COLORS = [
  "#0ea5e9",
  "#10b981",
  "#06b6d4",
  "#6366f1",
  "#14b8a6",
  "#3b82f6",
];
const DARK_PERIOD_COLORS = [
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#84cc16",
  "#ec4899",
  "#8b5cf6",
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
    const activeColors =
      theme === "dark" ? DARK_PERIOD_COLORS : LIGHT_PERIOD_COLORS;
    const colorIndex = periods.length % activeColors.length;

    const newPeriod = {
      id: newId,
      start: start,
      end: end,
      color: activeColors[colorIndex],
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
