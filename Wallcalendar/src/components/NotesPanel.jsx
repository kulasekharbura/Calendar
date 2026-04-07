import React from "react";

const NotesPanel = ({ notes, setNotes }) => {
  return (
    <div className="notes-panel">
      <h3>Notes</h3>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Jot down your memos for the month here..."
        className="notes-textarea"
      />
      <div className="notes-footer">
        <small>Notes auto-save locally.</small>
      </div>
    </div>
  );
};

export default NotesPanel;
