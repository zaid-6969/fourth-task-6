import { useEffect, useRef, useState } from "react";
import "../styles/Aside.scss";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  IoPersonCircleOutline,
  IoReorderTwoSharp,
  IoChevronDown,
  IoChevronForward,
} from "react-icons/io5";
import { IoMdTime } from "react-icons/io";
import { IoIosStarOutline } from "react-icons/io";
import { RiApps2AddLine } from "react-icons/ri";
import { SiSaturn } from "react-icons/si";
import { FiAlignCenter } from "react-icons/fi";
import { BsGrid1X2 } from "react-icons/bs";
import { FaUserFriends } from "react-icons/fa";
import { TbAdjustmentsFilled } from "react-icons/tb";
import { useSelector } from "react-redux";

import { collection, onSnapshot, doc, getDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "../firebase/firebase";
import style from "../styles/btn.module.scss";
import StarredPopup from "../components/StarredPopup";

const Asidebar = () => {
  const showBox = useSelector((state) => state.ui.showBox);
  const navigate = useNavigate();
  const location = useLocation();

  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [isSpacesOpen, setIsSpacesOpen] = useState(false);
  const [showStarred, setShowStarred] = useState(false);
  const [role, setRole] = useState(null);

  const starredRef = useRef(null);

  const auth = getAuth();
  const currentUser = auth.currentUser;

  /* =========================
     FETCH USER ROLE
  ========================= */
  useEffect(() => {
    const fetchRole = async () => {
      if (!currentUser) return;

      const snap = await getDoc(doc(db, "users", currentUser.uid));

      if (snap.exists()) {
        setRole(snap.data().role); // admin | user
      }
    };

    fetchRole();
  }, [currentUser]);

  /* =========================
     FETCH PROJECTS (REALTIME)
  ========================= */
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "projects"), (snap) => {
      const list = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setProjects(list);
    });

    return () => unsub();
  }, []);

  /* =========================
     FILTER PROJECTS
  ========================= */
  useEffect(() => {
    if (!currentUser || !role) return;

    if (role === "admin") {
      setFilteredProjects(projects);
    } else {
      setFilteredProjects(
        projects.filter((project) =>
          project.assignedUserIds?.includes(currentUser.uid),
        ),
      );
    }
  }, [projects, role, currentUser]);

  /* =========================
     AUTO OPEN SPACES
  ========================= */
  useEffect(() => {
    if (location.pathname.startsWith("/spaces/")) {
      setIsSpacesOpen(true);
    }
  }, [location.pathname]);

  /* =========================
     CLOSE STARRED ON OUTSIDE CLICK
  ========================= */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        showStarred &&
        starredRef.current &&
        !starredRef.current.contains(e.target)
      ) {
        setShowStarred(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showStarred]);

  const asideMenu = [
    { icon: <IoPersonCircleOutline />, label: "For you", path: "/homeuser" },
    {
      icon: <IoMdTime />,
      label: "Recent",
      path: "/recent",
      label2: <IoChevronForward />,
    },
    {
      icon: <IoIosStarOutline />,
      label: "Starred",
      label2: <IoChevronForward />,
    },
    { icon: <RiApps2AddLine />, label: "Apps", path: "/apps" },
    { icon: <IoReorderTwoSharp />, label: "Plans", path: "/plans" },
    { icon: <SiSaturn />, label: "Spaces", path: "/spaces" },
    { icon: <FiAlignCenter />, label: "Filters", path: "/filters" },
    { icon: <BsGrid1X2 />, label: "Dashboards", path: "/dashboards" },
    { icon: <FaUserFriends />, label: "Teams", path: "/teams" },
    {
      icon: <TbAdjustmentsFilled />,
      label: "Customize sidebar",
      path: "/settings",
    },
  ];

  return (
    <div className={`aside-container ${showBox ? "open" : "collapsed"}`}>
      <ul className="aside-menu">
        {asideMenu.map((item, index) => (
          <li key={index} className="aside-item">
            {/* ⭐ STARRED */}
            {item.label === "Starred" ? (
              <div
                className="aside-link"
                ref={starredRef}
                onClick={() => setShowStarred((p) => !p)}
              >
                <div className={style["aside-list-items-first"]}>
                  <span>{item.icon}</span>
                  <p>{item.label}</p>
                </div>
                 <div>{item.label2}</div>
                {showStarred && (
                  <StarredPopup onClose={() => setShowStarred(false)} />
                )}
              </div>
            ) : item.label === "Spaces" ? (
              <>
                {/* 🔹 SPACES TOGGLE */}
                <div
                  className="aside-link space-toggle"
                  onClick={() => setIsSpacesOpen(!isSpacesOpen)}
                >
                  <span>{item.icon}</span>
                  <p>{item.label}</p>
                  <span className="arrow">
                    {isSpacesOpen ? <IoChevronDown /> : <IoChevronForward />}
                  </span>
                </div>

                {/* 🔹 SPACES LIST */}
                {isSpacesOpen && (
                  <ul className="aside-submenu">
                    {filteredProjects.length === 0 ? (
                      <li className="aside-sub-item" style={{ opacity: 0.6 }}>
                        No projects assigned
                      </li>
                    ) : (
                      filteredProjects.map((project) => (
                        <li
                          key={project.id}
                          className={`aside-sub-item ${
                            location.pathname === `/spaces/${project.id}`
                              ? "aside-project-active"
                              : ""
                          }`}
                          onClick={() => navigate(`/spaces/${project.id}`)}
                        >
                          <span className="project-dot" />
                          {project.name}
                        </li>
                      ))
                    )}
                  </ul>
                )}
              </>
            ) : (
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  isActive ? "aside-link active" : "aside-link"
                }
              >
                <div className={style["aside-list-items-first"]}>
                  <span>{item.icon}</span>
                  <p>{item.label}</p>
                </div>
                <div>{item.label2}</div>
              </NavLink>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Asidebar;
