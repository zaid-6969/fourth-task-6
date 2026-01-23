import React, { useEffect, useState } from "react";
import "../styles/User.scss";
import Tabination from "../components/Tabination";
import SupportCard from "../components/Card";
import Creationmodule from "../components/Creationmodule";
import { useSelector } from "react-redux";
import { db } from "../firebase/firebase";
import { getAuth } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import WorkedOnTable from "../components/WorkedOn";
import ProjectWorkTable from "../components/ProjectWorkTable";
import { useAuth } from "../auth/AuthProvider";
import ProjectAssignmentTable from "../components/ProjectAssignedProjectsTable";
import StarredProjectsTable from "../components/StarredProjectsTable";

const UsersPage = () => {
  const showModule = useSelector((state) => state.module.showModule);
  const { role } = useAuth(); // role = "admin" | "user"

  const [projects, setProjects] = useState([]);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const auth = getAuth();
        const currentUser = auth.currentUser;

        if (!currentUser) return;

        const q = query(
          collection(db, "projects"),
          where("assignedUserIds", "array-contains", currentUser.uid),
        );

        const snapshot = await getDocs(q);

        const projectList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setProjects(projectList);
      } catch (error) {
        console.error("Error fetching projects:", error);
      }
    };

    fetchProjects();
  }, []);

  const [selectedProject, setSelectedProject] = useState(null);

  const tabs = [
    {
      id: "Worked on",
      label: "Worked on",
      content:
        role === "admin" ? (
          <ProjectAssignmentTable mode="admin" />
        ) : (
          <ProjectAssignmentTable mode="user" />
        ),
    },
    {
      id: "Viewed",
      label: "Viewed",
      content: <ProjectWorkTable />,
    },
    {
      id: "Assigned to me",
      label: "Assigned to me",
      content: <WorkedOnTable project={selectedProject} />,
    },
    {
      id: "Starred",
      label: "Starred",
      content:  <StarredProjectsTable/> ,
    },
    {
      id: "Boards",
      label: "Boards",
      content: (
        <div>
          <h2>📋 Boards</h2>
        </div>
      ),
    },
  ];

  return (
    <>
      {/* MODULE */}
      <div
        style={{ display: showModule ? "flex" : "none" }}
        className="creation-module"
      >
        <Creationmodule />
      </div>

      <div className="landing-container">
        <div className="landing">
          <h2>For you</h2>
          <div className="hr"></div>

          <div className="tabination-container">
            <div>
              <div className="tabination-topic">
                <p>Recent spaces</p>
                <p style={{ color: "#669df1" }}>View all spaces</p>
              </div>

              {/* 🔹 PROJECT CARDS (ONLY ASSIGNED) */}
              <div className="card-container">
                {projects.length === 0 && <p>No projects assigned to you</p>}

                {projects.map((project) => (
                  <SupportCard
                    key={project.id}
                    onClick={() =>
                      setSelectedProject({
                        id: project.id,
                        name: project.name,
                      })
                    }
                  >
                    {project.name}
                  </SupportCard>
                ))}
              </div>
            </div>
            <div className="home-tabination ">
              <Tabination
                style={{ height: "45vh" }}
                tabs={tabs}
                selectedProject={selectedProject}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UsersPage;
