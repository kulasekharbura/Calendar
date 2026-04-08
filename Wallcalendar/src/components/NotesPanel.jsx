import React from "react";
import { format } from "date-fns";
import { ArrowLeft, Trash2 } from "lucide-react";

const NotesPanel = ({
  monthNotes,
  setMonthNotes,
  periods,
  setPeriods,
  activePeriodId,
  setActivePeriodId,
}) => {
  const activePeriod = periods?.find((p) => p.id === activePeriodId);

  const handlePeriodNoteChange = (e) => {
    const updatedPeriods = periods.map((p) =>
      p.id === activePeriodId ? { ...p, notes: e.target.value } : p,
    );
    setPeriods(updatedPeriods);
  };

  const handleDeletePeriod = () => {
    setPeriods(periods.filter((p) => p.id !== activePeriodId));
    setActivePeriodId(null);
  };

  if (activePeriodId && activePeriod) {
    return (
      <div className="notes-panel period-view">
        <button
          className="back-btn"
          onClick={() => setActivePeriodId(null)}
          aria-label="Go back to month view"
        >
          <ArrowLeft size={16} /> Back to Month
        </button>

        <div
          className="period-header"
          style={{ borderLeftColor: activePeriod.color }}
        >
          <h3>Period Notes</h3>
          <p className="period-dates">
            {format(activePeriod.start, "MMM d, yyyy")} -{" "}
            {format(activePeriod.end, "MMM d, yyyy")}
          </p>
        </div>

        <textarea
          value={activePeriod.notes}
          onChange={handlePeriodNoteChange}
          placeholder="Jot down notes for this specific period..."
          className="notes-textarea"
          aria-label="Period notes"
        />

        <div className="notes-footer">
          <button
            className="delete-btn"
            onClick={handleDeletePeriod}
            aria-label="Delete this period"
          >
            <Trash2 size={14} /> Delete Period
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="notes-panel">
      <h3>Month Notes</h3>

      <textarea
        value={monthNotes}
        onChange={(e) => setMonthNotes(e.target.value)}
        placeholder="General memos for the entire month..."
        className="notes-textarea"
        aria-label="Monthly general notes"
      />

      <div className="notes-footer">
        <small>{periods?.length || 0} saved periods</small>
      </div>
    </div>
  );
};

export default NotesPanel;
