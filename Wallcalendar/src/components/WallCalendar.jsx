import React, { useState, useEffect } from "react";
import { addMonths, subMonths } from "date-fns";
import HeroSection from "./HeroSection";
import CalendarGrid from "./CalendarGrid";
import NotesPanel from "./NotesPanel";
import "./WallCalendar.css";

// Eye-friendly, cooling color palette for different periods
const PERIOD_COLORS = [
  "#0ea5e9",
  "#10b981",
  "#06b6d4",
  "#6366f1",
  "#14b8a6",
  "#3b82f6",
];

const WallCalendar = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // State for drawing a new period on the grid
  const [draftPeriod, setDraftPeriod] = useState({ start: null, end: null });
  const [hoverDate, setHoverDate] = useState(null);

  // State to track which period's notes we are viewing (null = Month view)
  const [activePeriodId, setActivePeriodId] = useState(null);

  // Load periods and notes from local storage, handling Date parsing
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

  // Auto-save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem("calendarPeriods", JSON.stringify(periods));
    localStorage.setItem("calendarMonthNotes", monthNotes);
  }, [periods, monthNotes]);

  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  // Finalize the drafted period and save it
  const createNewPeriod = (start, end) => {
    const newId = Date.now().toString();
    const colorIndex = periods.length % PERIOD_COLORS.length;

    const newPeriod = {
      id: newId,
      start: start,
      end: end,
      color: PERIOD_COLORS[colorIndex],
      notes: "", // Start with empty notes for this specific period
    };

    setPeriods([...periods, newPeriod]);
    setDraftPeriod({ start: null, end: null });
    setHoverDate(null);
    setActivePeriodId(newId); // Immediately open the notes panel for this new period
  };

  return (
    <div className="calendar-wrapper">
      <div className="calendar-container">
        {/* Left Side: Hero Image and Grid */}
        <div className="calendar-main">
          <HeroSection currentMonth={currentMonth} />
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

        {/* Right Side: Dynamic Notes Panel */}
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
