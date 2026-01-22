import React, { useState } from "react";
import KanbanCard from "./KanbanCard";
import { FiPlus } from "react-icons/fi";

const Column = ({
  column,
  index,
  moveCard,
  moveColumn,
  addCard,
  renameCard,
  renameColumn,
  deleteColumn,
}) => {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(column.title);
  const [showInput, setShowInput] = useState(false);
  const [text, setText] = useState("");

  /* 🟦 COLUMN DROP */
  const handleDrop = (e) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData("application/column");
    if (!raw) return;
    moveColumn(JSON.parse(raw).index, index);
  };

  /* 🟨 CARD DROP */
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
      onDrop={handleDrop}
    >
      {/* COLUMN TITLE */}
      <h3
        className="col-title-con"
        draggable
        onDoubleClick={() => setEditing(true)}
        onDragStart={(e) =>
          e.dataTransfer.setData(
            "application/column",
            JSON.stringify({ index }),
          )
        }
      >
        {editing ? (
          <input
            value={title}
            autoFocus
            onBlur={() => {
              renameColumn(column.id, title);
              setEditing(false);
            }}
            onChange={(e) => setTitle(e.target.value)}
          />
        ) : (
          title
        )}
        <button
          className="delete-column"
          onClick={() => deleteColumn(column.id)}
        >
          ✕
        </button>
      </h3>

      {/* CARDS */}
      <div className="column-scroll">
        {/* ✅ EMPTY COLUMN DROP ZONE */}
        {column.items.length === 0 && (
          <div
            className="empty-drop-zone"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleCardDrop(e, 0)}
          >
            Drop here
          </div>
        )}

        {column.items.map((item, i) => (
          <div
            key={item.id}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleCardDrop(e, i)}
          >
            <KanbanCard
              item={item}
              index={i}
              sourceCol={column.id}
              renameCard={renameCard}
            />
          </div>
        ))}

        {/* DROP AT END */}
        {column.items.length > 0 && (
          <div
            className="end-drop-zone"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleCardDrop(e, column.items.length)}
          />
        )}

        {/* ADD CARD */}
        {showInput ? (
          <div className="add-card">
            <button
              className="cancel-add"
              onClick={() => {
                setText("");
                setShowInput(false);
              }}
            >
              ✕
            </button>

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter task..."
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
