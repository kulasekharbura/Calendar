import React, { useState, useEffect } from "react";
import { addMonths, subMonths } from "date-fns";
import HeroSection from "./HeroSection";
import CalendarGrid from "./CalendarGrid";
import NotesPanel from "./NotesPanel";
import "./WallCalendar.css";

const WallCalendar = () => {
  // Track the month currently being viewed on the calendar
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Track the date range selection
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [hoverDate, setHoverDate] = useState(null);

  // Load notes from localStorage on initial render, default to empty string
  const [notes, setNotes] = useState(() => {
    return localStorage.getItem("calendarNotes") || "";
  });

  // Automatically save notes to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("calendarNotes", notes);
  }, [notes]);

  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  return (
    <div className="calendar-wrapper">
      <div className="calendar-container">
        {/* Left Side: Image and Dates */}
        <div className="calendar-main">
          <HeroSection currentMonth={currentMonth} />
          <CalendarGrid
            currentMonth={currentMonth}
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
            hoverDate={hoverDate}
            setHoverDate={setHoverDate}
            onNextMonth={handleNextMonth}
            onPrevMonth={handlePrevMonth}
          />
        </div>

        {/* Right Side: Notes */}
        <div className="calendar-sidebar">
          <NotesPanel notes={notes} setNotes={setNotes} />
        </div>
      </div>
    </div>
  );
};

export default WallCalendar;
