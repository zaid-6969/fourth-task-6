import React, { useEffect, useState } from "react";
import { ImCross } from "react-icons/im";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";

const IssueModal = ({ item, projectName, onClose }) => {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!item?.ticketId) {
      console.warn("❌ ticketId missing on card", item);
      setLoading(false);
      return;
    }

    const fetchTicket = async () => {
      setLoading(true);

      console.log("👉 FETCHING TICKET ID:", item.ticketId);

      const snap = await getDoc(doc(db, "tickets", item.ticketId));

      if (snap.exists()) {
        console.log("✅ TICKET FOUND", snap.data());
        setTicket(snap.data());
      } else {
        console.error("❌ NO TICKET FOUND");
      }

      setLoading(false);
    };

    fetchTicket();
  }, [item]);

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

        <div className="divider" />

        <div className="form-group">
          <label>Status</label>
          <p>{item.columnTitle}</p>
        </div>

        {loading ? (
          <p style={{ color: "#9ca3af" }}>Loading issue details…</p>
        ) : (
          <>
            <div className="form-group">
              <label>Summary</label>
              <div
                className="ticket-summary"
                dangerouslySetInnerHTML={{
                  __html:
                    ticket?.summary?.trim()
                      ? ticket.summary
                      : "<em>No summary provided</em>",
                }}
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <div
                className="ticket-description"
                dangerouslySetInnerHTML={{
                  __html:
                    ticket?.description?.trim()
                      ? ticket.description
                      : "<em>No description provided</em>",
                }}
              />
              
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default IssueModal;
