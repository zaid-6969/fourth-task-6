import { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "../firebase/firebase";

import SupportCard from "../components/Card";
import Tabination from "../components/Tabination";

import { LuPencil } from "react-icons/lu";
import ProjectAssignmentTable from "../components/ProjectAssignedProjectsTable";
import '../styles/Admin.scss'

const AdminPage = () => {
  const [projectName, setProjectName] = useState("");
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [loading, setLoading] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  /* 🔹 FETCH USERS */
  useEffect(() => {
    const fetchUsers = async () => {
      const snap = await getDocs(collection(db, "users"));
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    };
    fetchUsers();
  }, []);

  /* 🔹 FETCH PROJECTS */
  useEffect(() => {
    const fetchProjects = async () => {
      const snap = await getDocs(collection(db, "projects"));
      setProjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    };
    fetchProjects();
  }, []);

  /* 🔹 CREATE PROJECT (FIXED) */
  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!projectName || selectedUsers.length === 0) return;

    const auth = getAuth();
    const user = auth.currentUser;
    if (!user) return;

    setLoading(true);
    try {
      await addDoc(collection(db, "projects"), {
        name: projectName,
        assignedUserIds: selectedUsers,
        createdAt: serverTimestamp(),

        // 🔥 REQUIRED FOR ADMIN TABLE
        createdBy: user.uid,
        createdByName: user.displayName || user.email,
      });

      setProjectName("");
      setSelectedUsers([]);

      const snap = await getDocs(collection(db, "projects"));
      setProjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  /* 🔹 DELETE PROJECT */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    await deleteDoc(doc(db, "projects", id));
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  /* 🔹 UPDATE PROJECT */
  const handleUpdate = async (id) => {
    if (!editName.trim()) return;

    await updateDoc(doc(db, "projects", id), {
      name: editName,
    });

    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name: editName } : p))
    );

    setEditingId(null);
    setEditName("");
  };

  /* 🔹 TABINATION */
  const tabs = [
    {
      id: "WorkedOn",
      label: "Worked on",
      content: <ProjectAssignmentTable mode="admin" />,
    },
  ];

  return (
    <div className="admin-page">
      <h2 className="admin-title">Admin – Create Project</h2>

      {/* 🔹 CREATE PROJECT */}
      <form className="admin-form" onSubmit={handleCreateProject}>
        <input
          className="admin-input"
          placeholder="Project name"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
        />

        {/* 🔹 USER SELECT */}
        <div className="user-dropdown">
          <div
            className="user-dropdown-trigger"
            onClick={() => setShowUserDropdown((p) => !p)}
          >
            {selectedUsers.length === 0
              ? "Assign users"
              : `${selectedUsers.length} user(s) selected`}
            <span className="arrow">▾</span>
          </div>

          {showUserDropdown && (
            <div className="user-dropdown-menu">
              {users
                .filter((u) => u.role !== "admin")
                .map((u) => {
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

        <button className="admin-btn primary" disabled={loading}>
          {loading ? "Creating..." : "Create Project"}
        </button>
      </form>

      

      {/* 🔹 ALL PROJECTS */}
      <h3 className="admin-subtitle">All Projects</h3>

      <div className="card-container admin-project-list">
        {projects.map((project) => (
          <SupportCard
            key={project.id}
            showDelete
            onDelete={() => handleDelete(project.id)}
          >
            {editingId === project.id ? (
              <div className="admin-edit-row">
                <input
                  className="admin-input"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
                <button
                  className="admin-btn secondary"
                  onClick={() => handleUpdate(project.id)}
                >
                  Save
                </button>
              </div>
            ) : (
              <>
                <h4 className="project-title">
                  {project.name}
                  <button
                    className="admin-btn secondary"
                    onClick={() => {
                      setEditingId(project.id);
                      setEditName(project.name);
                    }}
                  >
                    <LuPencil />
                  </button>
                </h4>

                <p className="project-meta">
                  👥 Assigned users: {project.assignedUserIds?.length || 0}
                </p>
              </>
            )}
          </SupportCard>
        ))}
      </div>
      {/* 🔹 TABINATION */}
      <div className="home-tabination">
        <Tabination tabs={tabs} />
      </div>
    </div>
  );
};

export default AdminPage;
