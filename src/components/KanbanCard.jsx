import React, { useState } from "react";

const KanbanCard = ({ item, sourceCol, index, renameCard }) => {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(item.content);

  const handleDragStart = (e) => {
    e.stopPropagation();
    e.dataTransfer.setData(
      "application/card",
      JSON.stringify({
        card: item,
        sourceCol,
        fromIndex: index,
      }),
    );
  };

  return (
    <div
      className="kanban-card"
      draggable
      onDragStart={handleDragStart}
      onDoubleClick={() => setEditing(true)}
    >
      {editing ? (
        <input
          value={text}
          autoFocus
          onBlur={() => {
            renameCard(sourceCol, item.id, text);
            setEditing(false);
          }}
          onChange={(e) => setText(e.target.value)}
        />
      ) : (
        <p className="card-content">{item.content}</p>
      )}

      {/* 🔥 META INFO */}
      <div className="card-meta">
        <span className="card-user">👤 {item.createdByName || "Unknown"}</span>

        <span className="card-date">
          {item.createdAt
            ? new Date(item.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "2-digit",
                year: "numeric",
              })
            : ""}
        </span>
      </div>
    </div>
  );
};

export default KanbanCard;
