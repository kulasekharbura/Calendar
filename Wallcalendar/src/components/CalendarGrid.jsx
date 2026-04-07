import React from "react";
import {
  format,
  addDays,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  isSameMonth,
  isSameDay,
  isWithinInterval,
  isAfter,
  isBefore,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

const CalendarGrid = ({
  currentMonth,
  periods,
  draftPeriod,
  setDraftPeriod,
  hoverDate,
  setHoverDate,
  createNewPeriod,
  onNextMonth,
  onPrevMonth,
  setActivePeriodId,
}) => {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);

  // Start weeks on Monday
  const startDateOfWeek = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDateOfWeek = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const handleDateClick = (clickedDate) => {
    // 1. If no start date is selected, start drafting a new period
    if (!draftPeriod.start) {
      setDraftPeriod({ start: clickedDate, end: null });
      setActivePeriodId(null); // Switch to month view while dragging
    }
    // 2. If start date exists but no end date, finish the draft
    else if (draftPeriod.start && !draftPeriod.end) {
      if (isBefore(clickedDate, draftPeriod.start)) {
        // If they click backwards in time, reset the start date
        setDraftPeriod({ start: clickedDate, end: null });
      } else {
        // Valid end date selected, create the period
        createNewPeriod(draftPeriod.start, clickedDate);
      }
    }
  };

  // Find all saved periods that this specific day falls inside
  const getPeriodsForDay = (day) => {
    return periods.filter((p) =>
      isWithinInterval(day, { start: p.start, end: p.end }),
    );
  };

  // Check if a day is actively being hovered over during a selection drag
  const isDayInDraft = (day) => {
    if (draftPeriod.start && isSameDay(day, draftPeriod.start)) return true;
    if (
      draftPeriod.start &&
      !draftPeriod.end &&
      hoverDate &&
      isAfter(hoverDate, draftPeriod.start)
    ) {
      return isWithinInterval(day, {
        start: draftPeriod.start,
        end: hoverDate,
      });
    }
    return false;
  };

  const rows = [];
  let days = [];
  let day = startDateOfWeek;

  while (day <= endDateOfWeek) {
    for (let i = 0; i < 7; i++) {
      const cloneDay = day;
      const dayPeriods = getPeriodsForDay(cloneDay);
      const isDrafting = isDayInDraft(cloneDay);
      const isCurrentMonth = isSameMonth(cloneDay, monthStart);

      days.push(
        <div
          className={`day-cell ${!isCurrentMonth ? "disabled" : ""} ${isDrafting ? "drafting" : ""}`}
          key={cloneDay.toString()}
          onClick={() => isCurrentMonth && handleDateClick(cloneDay)}
          onMouseEnter={() => setHoverDate(cloneDay)}
          onMouseLeave={() => setHoverDate(null)}
        >
          <span className="date-number">{format(cloneDay, "d")}</span>

          {/* Render the overlapping indicator bars beneath the number */}
          <div className="period-indicators">
            {dayPeriods.map((p) => (
              <div
                key={p.id}
                className="period-bar"
                style={{ backgroundColor: p.color }}
                onClick={(e) => {
                  e.stopPropagation(); // Prevent triggering a new date selection
                  setActivePeriodId(p.id); // Open notes for this specific period
                }}
                title="Click to view notes"
              />
            ))}
          </div>
        </div>,
      );
      day = addDays(day, 1);
    }
    rows.push(
      <div className="grid-row" key={day}>
        {days}
      </div>,
    );
    days = [];
  }

  const weekDays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

  return (
    <div className="calendar-grid-container">
      <div className="calendar-header">
        <button onClick={onPrevMonth} className="nav-btn">
          <ChevronLeft size={20} />
        </button>
        <span className="current-month-label">
          {format(currentMonth, "MMMM yyyy")}
        </span>
        <button onClick={onNextMonth} className="nav-btn">
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="weekdays-row">
        {weekDays.map((wd) => (
          <div key={wd} className="weekday">
            {wd}
          </div>
        ))}
      </div>
      <div className="days-grid">{rows}</div>
    </div>
  );
};

export default CalendarGrid;
