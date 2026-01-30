import React, { useState } from "react";
import KanbanCard from "./KanbanCard";
import { FiPlus } from "react-icons/fi";

const Column = ({
  column,
  index,
  moveCard,
  moveColumn,
  addCard,
  projectName,
}) => {
  const [showInput, setShowInput] = useState(false);
  const [text, setText] = useState("");

  const items = Array.isArray(column.items) ? column.items : [];

  /* 🟨 COLUMN DROP */
  const handleColumnDrop = (e) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData("application/column");
    if (!raw) return;
    moveColumn(JSON.parse(raw).index, index);
  };

  /* 🟦 CARD DROP */
  const handleCardDrop = (e, toIndex) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData("application/card");
    if (!raw) return;

    const { card, sourceCol, fromIndex } = JSON.parse(raw);
    moveCard(sourceCol, column.id, card, fromIndex, toIndex);
  };

  return (
    <div
      className="column"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleColumnDrop}
    >

      <h3
        draggable
        onDragStart={(e) =>
          e.dataTransfer.setData(
            "application/column",
            JSON.stringify({ index })
          )
        }
      >
        {column.title}
      </h3>
      <div className="column-scroll">
        {items.length === 0 && (
          <div
            className="empty-drop-zone"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleCardDrop(e, 0)}
          >
            Drop here
          </div>
        )}

        {items.map((item, i) => (
          <div
            key={item.id}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleCardDrop(e, i)}
          >
            <KanbanCard
              item={item}
              index={i}
              sourceCol={column.id}
              projectName={projectName}
            />
          </div>
        ))}

        {items.length > 0 && (
          <div
            className="end-drop-zone"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleCardDrop(e, items.length)}
          />
        )}

        {showInput ? (
          <div className="add-card">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button
              onClick={() => {
                if (!text.trim()) return;
                addCard(column.id, text);
                setText("");
                setShowInput(false);
              }}
            >
              Add
            </button>
          </div>
        ) : (
          <button className="create-card" onClick={() => setShowInput(true)}>
            <FiPlus /> Create
          </button>
        )}
      </div>
    </div>
  );
};

export default Column;
