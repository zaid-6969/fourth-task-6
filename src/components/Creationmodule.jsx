import React, { useState } from "react";
import { ImCross } from "react-icons/im";
import { toggleModule } from "../store/module";
import { useDispatch } from "react-redux";
import "../styles/module.scss";

const Creationmodule = () => {
  const dispatch = useDispatch();

  /* 🔹 STATE */
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);

  /* 🔹 MOCK USERS (replace with API / redux later) */
  const users = [
    { id: 1, name: "John", role: "user" },
    { id: 2, name: "Sara", role: "user" },
    { id: 3, name: "Admin", role: "admin" },
    { id: 4, email: "test@mail.com", role: "user" },
  ];

  return (
    <div className="create-task">
      <button
        className="close-btn"
        onClick={() => dispatch(toggleModule())}
      >
        <ImCross />
      </button>

      <h1>Create Task</h1>
      <p className="subtitle">
        Required fields are marked with an asterisk *
      </p>

      <div className="form-group">
        <label>Spaces *</label>
        <input type="text" />
      </div>

      <div className="form-group">
        <label>Task Name *</label>
        <input type="text" />
      </div>

      {/* 🔹 ASSIGN USERS DROPDOWN */}
      <div className="form-group">
        <label>Assign Users</label>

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
                      className={`user-option ${
                        selected ? "selected" : ""
                      }`}
                      onClick={() =>
                        setSelectedUsers((prev) =>
                          selected
                            ? prev.filter((id) => id !== u.id)
                            : [...prev, u.id]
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

      <p className="learn">Learn about work types</p>

      <div className="divider"></div>

      <div className="form-group">
        <label>Status</label>
        <select>
          <option>To Do</option>
          <option>In Progress</option>
          <option>Done</option>
        </select>
        <span className="hint">
          This is the initial status upon creation
        </span>
      </div>

      <div className="form-group">
        <label>Summary *</label>
        <input type="text" />
      </div>
    </div>
  );
};

export default Creationmodule;
