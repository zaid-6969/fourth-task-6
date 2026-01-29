import React, { useEffect, useState } from "react";
import { ImCross } from "react-icons/im";
import { useDispatch } from "react-redux";
import { toggleModule } from "../store/module";
import "../styles/module.scss";

import {
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "../firebase/firebase";
import style from '../styles/btn.module.scss'

const Creationmodule = () => {
  const dispatch = useDispatch();
  const user = getAuth().currentUser;

  /* ================= LOCAL STATE ================= */
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [columns, setColumns] = useState([]);

  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedColumn, setSelectedColumn] = useState(null);
  const [selectedUsers, setSelectedUsers] = useState([]);

  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const [showColumnDropdown, setShowColumnDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");

  /* ================= DEFAULT ASSIGNEE ================= */
  useEffect(() => {
    if (user?.uid) setSelectedUsers([user.uid]);
  }, [user]);

  /* ================= FETCH USERS ================= */
  useEffect(() => {
    const fetchUsers = async () => {
      const snap = await getDocs(collection(db, "users"));
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    };
    fetchUsers();
  }, []);

  /* ================= FETCH PROJECTS ================= */
  useEffect(() => {
    const fetchProjects = async () => {
      const snap = await getDocs(collection(db, "projects"));
      setProjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    };
    fetchProjects();
  }, []);

  /* ================= LOAD COLUMNS WHEN PROJECT CHANGES ================= */
  useEffect(() => {
    if (!selectedProject) {
      setColumns([]);
      setSelectedColumn(null);
      return;
    }

    const loadColumns = async () => {
      const boardRef = doc(
        db,
        "projects",
        selectedProject.id,
        "kanban",
        "board"
      );

      const snap = await getDoc(boardRef);
      if (!snap.exists()) {
        setColumns([]);
        return;
      }

      const board = snap.data();
      const cols = Array.isArray(board.columns) ? board.columns : [];

      setColumns(cols);
      setSelectedColumn(cols[0] || null); // auto-select first column
    };

    loadColumns();
  }, [selectedProject]);

  /* ================= CREATE TICKET ================= */
  const handleCreateTicket = async () => {
    if (!title || !selectedProject || !selectedColumn) return;

    // 1️⃣ Save ticket (history / table)
    await addDoc(collection(db, "tickets"), {
      title,
      summary,
      projectId: selectedProject.id,
      columnId: selectedColumn.id,
      assignees: selectedUsers,
      createdBy: user.uid,
      createdByName: user.displayName || user.email,
      createdAt: new Date().toISOString(),
    });

    // 2️⃣ Push card into Kanban board
    const boardRef = doc(
      db,
      "projects",
      selectedProject.id,
      "kanban",
      "board"
    );

    const snap = await getDoc(boardRef);
    if (!snap.exists()) return;

    const board = snap.data();

    const updatedColumns = board.columns.map((col) =>
      col.id === selectedColumn.id
        ? {
            ...col,
            items: [
              ...(Array.isArray(col.items) ? col.items : []),
              {
                id: Date.now().toString(),
                content: title,
                columnId: col.id,
                columnTitle: col.title,
                createdBy: user.uid,
                createdByName: user.displayName || user.email,
                createdAt: new Date().toISOString(),
              },
            ],
          }
        : col
    );

    await setDoc(boardRef, { columns: updatedColumns }, { merge: true });

    dispatch(toggleModule());
  };

  return (
    <div className="create-task">
      <button className="close-btn" onClick={() => dispatch(toggleModule())}>
        <ImCross />
      </button>

      <h1>Create Ticket</h1>

      {/* ================= PROJECT ================= */}
      <div className="form-group">
        <label>Project *</label>

        <div className="user-dropdown">
          <div
            className={style["user-dropdown-trigger"]}
            onClick={() => setShowProjectDropdown((p) => !p)}
          >
            {selectedProject ? selectedProject.name : "Select project"}
            <span className="arrow">▾</span>
          </div>

          {showProjectDropdown && (
            <div className={style["user-dropdown-menu"]}>
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="user-option"
                  onClick={() => {
                    // 🔥 force new reference
                    setSelectedProject({ ...p });
                    setShowProjectDropdown(false);
                  }}
                >
                  {p.name}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ================= COLUMN ================= */}
      <div className="form-group">
        <label>Status *</label>

        <div className="user-dropdown">
          <div
            className={style["user-dropdown-trigger"]}
            onClick={() => {
              if (columns.length === 0) return;
              setShowColumnDropdown((p) => !p);
            }}
          >
            {selectedColumn ? selectedColumn.title : "Select column"}
            <span className="arrow">▾</span>
          </div>

          {showColumnDropdown && (
            <div className={style["user-dropdown-menu"]}>
              {columns.map((col) => (
                <div
                  key={col.id}
                  className="user-option"
                  onClick={() => {
                    setSelectedColumn(col);
                    setShowColumnDropdown(false);
                  }}
                >
                  {col.title}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ================= TITLE ================= */}
      <div className="form-group">
        <label>Title *</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>

      {/* ================= ASSIGNEES ================= */}
      <div className="form-group">
        <label>Assign Users</label>

        <div className="user-dropdown">
          <div
            className={style["user-dropdown-trigger"]}
            onClick={() => setShowUserDropdown((p) => !p)}
          >
            {selectedUsers.length === 0
              ? "Assign users"
              : `${selectedUsers.length} user selected`}
            <span className="arrow">▾</span>
          </div>

          {showUserDropdown && (
            <div className={style["user-dropdown-menu"]}>
              {users.map((u) => {
                const selected = selectedUsers.includes(u.id);
                return (
                  <div
                    key={u.id}
                    className={`user-option ${selected ? "selected" : ""}`}
                    onClick={() =>
                      setSelectedUsers((prev) =>
                        selected
                          ? prev.filter((id) => id !== u.id)
                          : [...prev, u.id]
                      )
                    }
                  >
                    <span className="user-name">{u.name || u.email}</span>
                    {selected && <span className="check">✔</span>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ================= SUMMARY ================= */}
      <div className="form-group">
        <label>Summary</label>
        <input
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
        />
      </div>

      <button
        className="admin-btn primary"
        disabled={!title || !selectedProject || !selectedColumn}
        onClick={handleCreateTicket}
      >
        Create Ticket
      </button>
    </div>
  );
};

export default Creationmodule;
