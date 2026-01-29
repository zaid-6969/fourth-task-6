import React from "react";
import { ImCross } from "react-icons/im";
// import "../styles/module.scss";

const IssueModal = ({ item, projectName, onClose }) => {
  if (!item) return null;

  return (
    <div className="creation-module">
      <div className="create-task">
        <button className="close-btn" onClick={onClose}>
          <ImCross />
        </button>

        <h1>{item.content}</h1>

        <p className="subtitle">
          Project: <strong>{projectName}</strong>
        </p>

        <div className="divider"></div>

        <div className="form-group">
          <label>Issued by</label>
          <p>{item.createdByName || "Unknown"}</p>
        </div>

        <div className="form-group">
          <label>Created at</label>
          <p>
            {item.createdAt
              ? new Date(item.createdAt).toLocaleString()
              : "—"}
          </p>
        </div>

        <div className="form-group">
          <label>Status</label>
          <p>{item.columnTitle}</p>
        </div>

        <div className="form-group">
          <label>Summary</label>
          <div
            style={{
              background: "#1f2933",
              padding: "12px",
              borderRadius: "8px",
              color: "#e5e7eb",
              fontSize: "14px",
              minHeight: "80px",
            }}
          >
            {item.summary || "No summary provided"}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueModal;
