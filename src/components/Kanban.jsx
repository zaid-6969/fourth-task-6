import React, { useEffect, useRef, useState } from "react";
import Column from "./Column";
import "../styles/kanbaborad.scss";
import { FiPlus } from "react-icons/fi";

import { useDispatch, useSelector } from "react-redux";
import { setColumns } from "../store/kanbanSlice";
import {
  doc,
  onSnapshot,
  setDoc,
  getDoc,
  collection,
  getDocs,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useAuth } from "../auth/AuthProvider";

const DEFAULT_COLUMNS = [
  { id: "todo", title: "To Do", items: [] },
  { id: "progress", title: "In Progress", items: [] },
  { id: "done", title: "Done", items: [] },
];

const KanbanBoard = ({ projectId }) => {
  const dispatch = useDispatch();
  const { user, role, loading } = useAuth();

  const isAdmin = role === "admin"; // still useful for other logic

  const rawColumns = useSelector((state) => state.kanban.columns);
  const columns = rawColumns.length ? rawColumns : DEFAULT_COLUMNS;

  const [users, setUsers] = useState([]);
  const [showColumnInput, setShowColumnInput] = useState(false);
  const [columnTitle, setColumnTitle] = useState("");

  const loaded = useRef(false);

  /* ⛔ WAIT FOR AUTH */
  if (loading) return null;

  /* 🔥 ENSURE BOARD EXISTS */
  useEffect(() => {
    if (!projectId) return;

    const ref = doc(db, "projects", projectId, "kanban", "board");

    const init = async () => {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, { columns: DEFAULT_COLUMNS });
      }
    };

    init();
  }, [projectId]);

  /* 🔥 REALTIME LOAD */
  useEffect(() => {
    if (!projectId) return;

    loaded.current = false;
    const ref = doc(db, "projects", projectId, "kanban", "board");

    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        dispatch(setColumns(snap.data().columns));
        loaded.current = true;
      }
    });

    return () => unsub();
  }, [projectId, dispatch]);

  /* 🔥 SAVE AFTER LOAD */
  useEffect(() => {
    if (!loaded.current || !projectId) return;

    const ref = doc(db, "projects", projectId, "kanban", "board");
    setDoc(ref, { columns }, { merge: true });
  }, [columns, projectId]);

  /* 🔥 LOAD USERS (ADMIN ONLY) */
  useEffect(() => {
    if (!isAdmin) return;

    const loadUsers = async () => {
      const snap = await getDocs(collection(db, "users"));
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    };

    loadUsers();
  }, [isAdmin]);

/* ➕ ADD CARD */
const addCard = (columnId, content, assignedTo) => {
  dispatch(
    setColumns(
      columns.map((col) =>
        col.id === columnId
          ? {
              ...col,
              items: [
                ...col.items,
                {
                  id: Date.now().toString(),
                  content,
                  assignedTo: assignedTo || null,

                  // 🔥 REQUIRED FOR TABLE
                  columnId,
                  columnTitle: col.title,

                  createdBy: user.uid,
                  createdByName: user.displayName || user.email,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : col
      )
    )
  );
};


  /* ✏️ RENAME CARD */
  const renameCard = (columnId, cardId, text) => {
    dispatch(
      setColumns(
        columns.map((col) =>
          col.id === columnId
            ? {
                ...col,
                items: col.items.map((i) =>
                  i.id === cardId ? { ...i, content: text } : i
                ),
              }
            : col
        )
      )
    );
  };

  /* ✏️ RENAME COLUMN */
  const renameColumn = (columnId, title) => {
    dispatch(
      setColumns(
        columns.map((col) =>
          col.id === columnId ? { ...col, title } : col
        )
      )
    );
  };

  /* 🗑 DELETE COLUMN */
  const deleteColumn = (columnId) => {
    dispatch(setColumns(columns.filter((c) => c.id !== columnId)));
  };

  /* 🟦 MOVE CARD */
  const moveCard = (fromCol, toCol, card, fromIndex, toIndex) => {
    const updated = structuredClone(columns);
    const source = updated.find((c) => c.id === fromCol);
    const target = updated.find((c) => c.id === toCol);

    source.items.splice(fromIndex, 1);
    target.items.splice(toIndex, 0, card);

    dispatch(setColumns(updated));
  };

  /* 🟨 MOVE COLUMN */
  const moveColumn = (from, to) => {
    const updated = [...columns];
    const [moved] = updated.splice(from, 1);
    updated.splice(to, 0, moved);
    dispatch(setColumns(updated));
  };

  return (
    <div className="kanban-board">
      {columns.map((col, index) => (
        <Column
          key={col.id}
          column={col}
          index={index}
          moveCard={moveCard}
          moveColumn={moveColumn}
          addCard={addCard}
          renameCard={renameCard}
          renameColumn={renameColumn}
          deleteColumn={deleteColumn}
          users={users}
          isAdmin={isAdmin}
          currentUser={user}
        />
      ))}

      {/* ✅ ANYONE CAN ADD COLUMN */}
      <div className="add-column">
        {showColumnInput ? (
          <div className="add-column-form">
            <input
              value={columnTitle}
              onChange={(e) => setColumnTitle(e.target.value)}
              autoFocus
              placeholder="Column name"
            />
            <button
              onClick={() => {
                if (!columnTitle.trim()) return;
                dispatch(
                  setColumns([
                    ...columns,
                    {
                      id: Date.now().toString(),
                      title: columnTitle,
                      items: [],
                    },
                  ])
                );
                setColumnTitle("");
                setShowColumnInput(false);
              }}
            >
              Add column
            </button>
          </div>
        ) : (
          <button onClick={() => setShowColumnInput(true)}>
            <FiPlus /> Add column
          </button>
        )}
      </div>
    </div>
  );
};

export default KanbanBoard;
