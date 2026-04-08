import React, { useState, useEffect, useRef } from "react";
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
  const [holidays, setHolidays] = useState({});
  const [activeMobileTooltip, setActiveMobileTooltip] = useState(null);

  const pressTimerRef = useRef(null);
  const flipTimeoutRef = useRef(null);
  const canAutoFlipRef = useRef(true);

  useEffect(() => {
    const fetchIcsHolidays = async () => {
      try {
        const response = await fetch("/indcal.ics");
        if (!response.ok) throw new Error("Local indcal.ics not found");

        const icsText = await response.text();
        const lines = icsText.split(/\r?\n/);
        const holidayMap = {};

        let tempDate = "";
        let tempName = "";

        lines.forEach((line) => {
          const trimmedLine = line.trim();

          if (trimmedLine.startsWith("DTSTART")) {
            const dateStr = trimmedLine.split(":")[1]?.trim();
            if (dateStr && dateStr.length >= 8) {
              tempDate = `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`;
            }
          } else if (trimmedLine.startsWith("SUMMARY")) {
            tempName = trimmedLine.split(":")[1]?.trim();
          } else if (trimmedLine.startsWith("END:VEVENT")) {
            if (tempDate && tempName) {
              holidayMap[tempDate] = holidayMap[tempDate]
                ? `${holidayMap[tempDate]}, ${tempName}`
                : tempName;
            }
            tempDate = "";
            tempName = "";
          }
        });

        setHolidays(holidayMap);
      } catch (error) {
        console.error("Holiday parsing failed:", error);
      }
    };

    fetchIcsHolidays();
  }, []);

  useEffect(() => {
    return () => {
      if (flipTimeoutRef.current) clearTimeout(flipTimeoutRef.current);
      if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
    };
  }, []);

  useEffect(() => {
    canAutoFlipRef.current = false;
  }, [currentMonth]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDateOfWeek = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDateOfWeek = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const handleTouchStart = (formattedDate, holidayName) => {
    if (!holidayName) return;
    pressTimerRef.current = setTimeout(() => {
      setActiveMobileTooltip(formattedDate);
    }, 500);
  };

  const handleTouchEnd = () => {
    if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
    setActiveMobileTooltip(null);
  };

  const handleMouseEnter = (day) => {
    setHoverDate(day);
    if (flipTimeoutRef.current) clearTimeout(flipTimeoutRef.current);

    if (isSameMonth(day, monthStart)) {
      canAutoFlipRef.current = true;
    }

    if (draftPeriod.start && !draftPeriod.end && canAutoFlipRef.current) {
      if (isBefore(day, monthStart)) {
        flipTimeoutRef.current = setTimeout(() => {
          canAutoFlipRef.current = false;
          onPrevMonth();
        }, 400);
      } else if (isAfter(day, monthEnd)) {
        flipTimeoutRef.current = setTimeout(() => {
          canAutoFlipRef.current = false;
          onNextMonth();
        }, 400);
      }
    }
  };

  const handleMouseLeave = () => {
    setHoverDate(null);
    if (flipTimeoutRef.current) clearTimeout(flipTimeoutRef.current);
  };

  const handleDateClick = (clickedDate) => {
    if (flipTimeoutRef.current) clearTimeout(flipTimeoutRef.current);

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

  const renderGrid = () => {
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
        const isMobileTooltipActive = activeMobileTooltip === formattedDate;

        days.push(
          <div
            className={`day-cell ${!isCurrentMonth ? "disabled" : ""} ${isDrafting ? "drafting" : ""} ${isSun ? "sunday-cell" : ""} ${isMobileTooltipActive ? "show-mobile-tooltip" : ""}`}
            key={cloneDay.toString()}
            onClick={() => isCurrentMonth && handleDateClick(cloneDay)}
            onMouseEnter={() => handleMouseEnter(cloneDay)}
            onMouseLeave={handleMouseLeave}
            onTouchStart={() => handleTouchStart(formattedDate, holidayName)}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            onTouchMove={handleTouchEnd}
            onContextMenu={(e) => {
              if (holidayName) {
                e.preventDefault();
                e.stopPropagation();
              }
            }}
          >
            {holidayName && (
              <>
                <div className="holiday-dot" />
                <div className="custom-tooltip">{holidayName}</div>
              </>
            )}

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
                  title="View period notes"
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
    return rows;
  };

  const weekDays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

  return (
    <div className="calendar-grid-container">
      <div className="calendar-header">
        <button
          onClick={onPrevMonth}
          className="nav-btn"
          aria-label="Previous month"
        >
          <ChevronLeft size={20} />
        </button>
        <span className="current-month-label">
          {format(currentMonth, "MMMM yyyy")}
        </span>
        <button
          onClick={onNextMonth}
          className="nav-btn"
          aria-label="Next month"
        >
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
      <div className="days-grid">{renderGrid()}</div>
    </div>
  );
};

export default CalendarGrid;
