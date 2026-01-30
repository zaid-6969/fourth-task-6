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

import style from "../styles/btn.module.scss";
import TextEditor from "./TextEditor";

const Creationmodule = () => {
  const dispatch = useDispatch();
  const user = getAuth().currentUser;

  /* ================= STATE ================= */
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
  const [summary, setSummary] = useState(""); // HTML
  const [description, setDescription] = useState(""); // HTML
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("medium");

  /* ================= DEFAULT ASSIGNEE ================= */
  useEffect(() => {
    if (user?.uid) setSelectedUsers([user.uid]);
  }, [user]);

  /* ================= LOAD USERS ================= */
  useEffect(() => {
    const loadUsers = async () => {
      const snap = await getDocs(collection(db, "users"));
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    };
    loadUsers();
  }, []);

  /* ================= LOAD PROJECTS ================= */
  useEffect(() => {
    const loadProjects = async () => {
      const snap = await getDocs(collection(db, "projects"));
      setProjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    };
    loadProjects();
  }, []);

  /* ================= LOAD COLUMNS ================= */
  useEffect(() => {
    if (!selectedProject) return;

    const loadColumns = async () => {
      const ref = doc(db, "projects", selectedProject.id, "kanban", "board");

      const snap = await getDoc(ref);
      if (!snap.exists()) return;

      const board = snap.data();
      setColumns(board.columns || []);
      setSelectedColumn(board.columns?.[0] || null);
    };

    loadColumns();
  }, [selectedProject]);

  /* ================= CREATE TICKET ================= */
  const handleCreateTicket = async () => {
    if (!title || !selectedProject || !selectedColumn) return;

    // 1️⃣ CREATE TICKET (SOURCE OF TRUTH)
    const ticketRef = await addDoc(collection(db, "tickets"), {
      title,
      summary,
      description,
      projectId: selectedProject.id,
      columnId: selectedColumn.id,
      assignees: selectedUsers,
      priority,
      dueDate,
      createdBy: user.uid,
      createdByName: user.displayName || user.email,
      createdAt: new Date().toISOString(),
    });

    // 2️⃣ ADD KANBAN CARD (LIGHTWEIGHT)
    const boardRef = doc(db, "projects", selectedProject.id, "kanban", "board");

    const snap = await getDoc(boardRef);
    if (!snap.exists()) return;

    const board = snap.data();

    const updatedColumns = board.columns.map((col) =>
      col.id === selectedColumn.id
        ? {
            ...col,
            items: [
              ...(col.items || []),
              {
                id: Date.now().toString(),
                ticketId: ticketRef.id,
                content: title,
                summary, // ✅ ADD
                description, // ✅ ADD
                priority,
                dueDate,
                columnId: col.id,
                columnTitle: col.title,
                createdBy: user.uid,
                createdByName: user.displayName || user.email,
                createdAt: new Date().toISOString(),
              },
            ],
          }
        : col,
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

      {/* PROJECT */}
      <div className="form-group">
        <label>Project *</label>
        <div className="user-dropdown">
          <div
            className={style["user-dropdown-trigger"]}
            onClick={() => setShowProjectDropdown((p) => !p)}
          >
            {selectedProject?.name || "Select project"}
            <span className="arrow">▾</span>
          </div>

          {showProjectDropdown && (
            <div className={style["user-dropdown-menu"]}>
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="user-option"
                  onClick={() => {
                    setSelectedProject(p);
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

      {/* STATUS */}
      <div className="form-group">
        <label>Status *</label>
        <select
          value={selectedColumn?.id || ""}
          onChange={(e) =>
            setSelectedColumn(columns.find((c) => c.id === e.target.value))
          }
        >
          {columns.map((col) => (
            <option key={col.id} value={col.id}>
              {col.title}
            </option>
          ))}
        </select>
      </div>

      {/* TITLE */}
      <div className="form-group">
        <label>Title *</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>

      {/* SUMMARY */}
      <div className="form-group">
        <label>Summary</label>
        <TextEditor value={summary} onChange={setSummary} />
      </div>

      {/* DESCRIPTION */}
      <div className="form-group">
        <label>Description</label>
        <TextEditor value={description} onChange={setDescription} />
      </div>

      {/* DUE DATE */}
      <div className="form-group">
        <label>Due date</label>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
      </div>

      {/* PRIORITY */}
      <div className="form-group">
        <label>Priority</label>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      <button
        className={style["create-btn"]}
        disabled={!title || !selectedProject || !selectedColumn}
        onClick={handleCreateTicket}
      >
        Create Ticket
      </button>
    </div>
  );
};

export default Creationmodule;
