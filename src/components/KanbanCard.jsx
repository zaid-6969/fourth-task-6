import React, { useState } from "react";
import IssueModal from "./IssueModal";

const KanbanCard = ({
  item,
  sourceCol,
  index,
  renameCard,
  projectName,
}) => {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(item.content);
  const [showModal, setShowModal] = useState(false);

  // 🔥 Track drag state
  const [isDragging, setIsDragging] = useState(false);

  const handleDragStart = (e) => {
    setIsDragging(true);
    e.stopPropagation();

    e.dataTransfer.setData(
      "application/card",
      JSON.stringify({
        card: item,
        sourceCol,
        fromIndex: index,
      })
    );
  };

  const handleDragEnd = () => {
    // small timeout so click doesn't fire after drag
    setTimeout(() => setIsDragging(false), 50);
  };

  const handleClick = () => {
    if (isDragging) return; // 🚫 ignore click after drag
    setShowModal(true);
  };

  return (
    <>
      <div
        className="kanban-card"
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onClick={handleClick}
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

        <div className="card-meta">
          <span className="card-user">
            👤 {item.createdByName || "Unknown"}
          </span>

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

      {showModal && (
        <IssueModal
          item={item}
          projectName={projectName}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
};

export default KanbanCard;
