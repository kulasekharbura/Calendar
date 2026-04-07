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
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  hoverDate,
  setHoverDate,
  onNextMonth,
  onPrevMonth,
}) => {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);

  // Set weekStartsOn: 1 to make Monday the first day of the week
  const startDateOfWeek = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDateOfWeek = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const dateFormat = "d";
  const rows = [];
  let days = [];
  let day = startDateOfWeek;
  let formattedDate = "";

  const handleDateClick = (clickedDate) => {
    // 1. If no start date, or we already have a full range, reset to new start date
    if (!startDate || (startDate && endDate)) {
      setStartDate(clickedDate);
      setEndDate(null);
    }
    // 2. If we have a start date but no end date
    else if (startDate && !endDate) {
      if (isBefore(clickedDate, startDate)) {
        // If they clicked a date before the start date, make IT the new start date
        setStartDate(clickedDate);
      } else {
        // Otherwise, successfully set the end date
        setEndDate(clickedDate);
      }
    }
  };

  const getDayClassNames = (currentDay) => {
    let classes = "day-cell ";

    if (!isSameMonth(currentDay, monthStart)) {
      classes += "disabled ";
    } else {
      if (startDate && isSameDay(currentDay, startDate))
        classes += "start-date selected ";
      if (endDate && isSameDay(currentDay, endDate))
        classes += "end-date selected ";

      // Fill the days in between start and end
      if (
        startDate &&
        endDate &&
        isWithinInterval(currentDay, { start: startDate, end: endDate })
      ) {
        if (
          !isSameDay(currentDay, startDate) &&
          !isSameDay(currentDay, endDate)
        ) {
          classes += "in-range ";
        }
      }

      // Dynamic hover highlighting
      if (
        startDate &&
        !endDate &&
        hoverDate &&
        isAfter(hoverDate, startDate) &&
        isWithinInterval(currentDay, { start: startDate, end: hoverDate })
      ) {
        if (
          !isSameDay(currentDay, startDate) &&
          !isSameDay(currentDay, hoverDate)
        ) {
          classes += "hover-range ";
        }
        if (isSameDay(currentDay, hoverDate)) {
          classes += "end-date-hover ";
        }
      }
    }
    return classes;
  };

  while (day <= endDateOfWeek) {
    for (let i = 0; i < 7; i++) {
      formattedDate = format(day, dateFormat);
      const cloneDay = day;

      days.push(
        <div
          className={getDayClassNames(cloneDay)}
          key={day}
          onClick={() => handleDateClick(cloneDay)}
          onMouseEnter={() => setHoverDate(cloneDay)}
          onMouseLeave={() => setHoverDate(null)}
        >
          <span>{formattedDate}</span>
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
