import React, { useState, useEffect } from "react";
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
  isSunday,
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
  // --- OFFLINE .ICS HOLIDAY PARSER ---
  const [holidays, setHolidays] = useState({});

  useEffect(() => {
    const fetchIcsHolidays = async () => {
      try {
        const response = await fetch("/indcal.ics");

        if (!response.ok) {
          throw new Error("Could not find indcal.ics in public directory");
        }

        const icsText = await response.text();
        const lines = icsText.split(/\r?\n/);

        const holidayMap = {};
        let tempDate = "";
        let tempName = "";

        // Parse .ics text line by line
        lines.forEach((rawLine) => {
          const line = rawLine.trim();

          if (line.startsWith("DTSTART")) {
            const dateString = line.split(":")[1]?.trim();
            if (dateString && dateString.length >= 8) {
              // Format as "YYYY-MM-DD"
              tempDate = `${dateString.substring(0, 4)}-${dateString.substring(4, 6)}-${dateString.substring(6, 8)}`;
            }
          } else if (line.startsWith("SUMMARY")) {
            tempName = line.split(":")[1]?.trim();
          } else if (line.startsWith("END:VEVENT")) {
            if (tempDate && tempName) {
              if (holidayMap[tempDate]) {
                holidayMap[tempDate] += `, ${tempName}`;
              } else {
                holidayMap[tempDate] = tempName;
              }
            }
            tempDate = "";
            tempName = "";
          }
        });

        setHolidays(holidayMap);
      } catch (error) {
        console.error("Failed to parse holidays:", error);
      }
    };

    fetchIcsHolidays();
  }, []);

  // --- CALENDAR MATH ---
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDateOfWeek = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDateOfWeek = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const handleDateClick = (clickedDate) => {
    if (!draftPeriod.start) {
      setDraftPeriod({ start: clickedDate, end: null });
      setActivePeriodId(null);
    } else if (draftPeriod.start && !draftPeriod.end) {
      if (isBefore(clickedDate, draftPeriod.start)) {
        setDraftPeriod({ start: clickedDate, end: null });
      } else {
        createNewPeriod(draftPeriod.start, clickedDate);
      }
    }
  };

  const getPeriodsForDay = (day) => {
    return periods.filter((p) =>
      isWithinInterval(day, { start: p.start, end: p.end }),
    );
  };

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

  // --- GRID RENDERING ---
  const rows = [];
  let days = [];
  let day = startDateOfWeek;

  while (day <= endDateOfWeek) {
    for (let i = 0; i < 7; i++) {
      const cloneDay = day;
      const dayPeriods = getPeriodsForDay(cloneDay);
      const isDrafting = isDayInDraft(cloneDay);
      const isCurrentMonth = isSameMonth(cloneDay, monthStart);
      const isSun = isSunday(cloneDay);

      const formattedDate = format(cloneDay, "yyyy-MM-dd");
      const holidayName = holidays[formattedDate];

      days.push(
        <div
          title={holidayName || ""}
          className={`day-cell ${!isCurrentMonth ? "disabled" : ""} ${isDrafting ? "drafting" : ""} ${isSun ? "sunday-cell" : ""}`}
          key={cloneDay.toString()}
          onClick={() => isCurrentMonth && handleDateClick(cloneDay)}
          onMouseEnter={() => setHoverDate(cloneDay)}
          onMouseLeave={() => setHoverDate(null)}
        >
          {holidayName && <div className="holiday-dot"></div>}

          <span className="date-number">{format(cloneDay, "d")}</span>

          <div className="period-indicators">
            {dayPeriods.map((p) => (
              <div
                key={p.id}
                className="period-bar"
                style={{ backgroundColor: p.color }}
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePeriodId(p.id);
                }}
                title={`View notes for this period`}
              />
            ))}
          </div>
        </div>,
      );
      day = addDays(day, 1);
    }
    rows.push(
      <div className="grid-row" key={day.toString()}>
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
          <div
            key={wd}
            className={`weekday ${wd === "SUN" ? "sunday-header" : ""}`}
          >
            {wd}
          </div>
        ))}
      </div>
      <div className="days-grid">{rows}</div>
    </div>
  );
};

export default CalendarGrid;
