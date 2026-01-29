import { useEffect, useState } from "react";
import { ImCross } from "react-icons/im";
import { useDispatch } from "react-redux";
import { toggleModule } from "../store/module";
import "../styles/module.scss";

import {
  collection,
  addDoc,
  getDocs,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "../firebase/firebase";

const Creationmodule = () => {
  const dispatch = useDispatch();
  const auth = getAuth();
  const currentUser = auth.currentUser;

  /* ---------------- STATE ---------------- */
  const [projects, setProjects] = useState([]);
  const [columns, setColumns] = useState([]);
  const [users, setUsers] = useState([]);

  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedColumn, setSelectedColumn] = useState(null);
  const [selectedUsers, setSelectedUsers] = useState([]);

  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const [showColumnDropdown, setShowColumnDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");

  /* ---------------- DEFAULT ASSIGNEE ---------------- */
  useEffect(() => {
    if (currentUser?.uid) {
      setSelectedUsers([currentUser.uid]);
    }
  }, [currentUser]);

  /* ---------------- FETCH USERS ---------------- */
  useEffect(() => {
    const fetchUsers = async () => {
      const snap = await getDocs(collection(db, "users"));
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    };
    fetchUsers();
  }, []);

  /* ---------------- FETCH PROJECTS ---------------- */
  useEffect(() => {
    const fetchProjects = async () => {
      const snap = await getDocs(collection(db, "projects"));
      setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    };
    fetchProjects();
  }, []);

  /* ---------------- FETCH COLUMNS (FIXED) ---------------- */
  useEffect(() => {
    if (!selectedProject) {
      setColumns([]);
      setSelectedColumn(null);
      return;
    }

    const fetchColumns = async () => {
      const snap = await getDocs(
        collection(db, "projects", selectedProject.id, "columns")
      );

      const cols = snap.docs.map(d => ({
        id: d.id,
        ...d.data(),
      }));

      setColumns(cols);
      setSelectedColumn(null); // reset when project changes
    };

    fetchColumns();
  }, [selectedProject]);

  /* ---------------- CREATE TICKET ---------------- */
  const handleCreateTicket = async () => {
    if (!title || !selectedProject || !selectedColumn) return;

    await addDoc(collection(db, "tickets"), {
      title,
      summary,
      projectId: selectedProject.id,
      columnId: selectedColumn.id,
      assignees: selectedUsers,
      createdBy: currentUser?.uid || null,
      createdAt: new Date(),
    });

    dispatch(toggleModule());
  };

  return (
    <div className="create-task">
      <button
        className="close-btn"
        onClick={() => dispatch(toggleModule())}
      >
        <ImCross />
      </button>

      <h1>Create Ticket</h1>

      {/* PROJECT */}
      <div className="form-group">
        <label>Project *</label>
        <div className="user-dropdown">
          <div
            className="user-dropdown-trigger"
            onClick={() => setShowProjectDropdown(p => !p)}
          >
            {selectedProject ? selectedProject.name : "Select project"}
            <span className="arrow">▾</span>
          </div>

          {showProjectDropdown && (
            <div className="user-dropdown-menu">
              {projects.map(p => (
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

      {/* COLUMN */}
      <div className="form-group">
        <label>Status *</label>
        <div className="user-dropdown">
          <div
            className="user-dropdown-trigger"
            onClick={() =>
              selectedProject && setShowColumnDropdown(p => !p)
            }
          >
            {selectedColumn
              ? selectedColumn.name
              : selectedProject
              ? "Select column"
              : "Select project first"}
            <span className="arrow">▾</span>
          </div>

          {showColumnDropdown && (
            <div className="user-dropdown-menu">
              {columns.map(c => (
                <div
                  key={c.id}
                  className="user-option"
                  onClick={() => {
                    setSelectedColumn(c);
                    setShowColumnDropdown(false);
                  }}
                >
                  {c.name}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* TITLE */}
      <div className="form-group">
        <label>Title *</label>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
      </div>

      {/* ASSIGNEES */}
      <div className="form-group">
        <label>Assign</label>
        <div className="user-dropdown">
          <div
            className="user-dropdown-trigger"
            onClick={() => setShowUserDropdown(p => !p)}
          >
            {selectedUsers.length === 0
              ? "Assign users"
              : `${selectedUsers.length} user(s) selected`}
            <span className="arrow">▾</span>
          </div>

          {showUserDropdown && (
            <div className="user-dropdown-menu">
              {users.map(u => {
                const selected = selectedUsers.includes(u.id);
                return (
                  <div
                    key={u.id}
                    className={`user-option ${selected ? "selected" : ""}`}
                    onClick={() =>
                      setSelectedUsers(prev =>
                        prev.includes(u.id)
                          ? prev.filter(id => id !== u.id) // unassign
                          : [...prev, u.id] // assign
                      )
                    }
                  >
                    <span className="user-name">
                      {u.name || u.email}
                    </span>
                    {selected && <span className="check">✔</span>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* SUMMARY */}
      <div className="form-group">
        <label>Summary</label>
        <input
          value={summary}
          onChange={e => setSummary(e.target.value)}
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
