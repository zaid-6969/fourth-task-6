import React, { use, useEffect ,useState ,  useRef} from "react";
import { FiGrid } from "react-icons/fi";
import { GoSidebarCollapse, GoSidebarExpand } from "react-icons/go";
import { FiPlus } from "react-icons/fi";
import { IoMdNotificationsOutline } from "react-icons/io";
import { LuSettings } from "react-icons/lu";
import { IoMdHelpCircleOutline } from "react-icons/io";
import "../styles/app.scss";
import image from "../assets/image/jira.jpg";
import { useDispatch, useSelector } from "react-redux";
import { toggleBox } from "../store/uiSlice";
import { toggleModule } from "../store/module";
import Logout from "../auth/Logout";
import { auth } from "../firebase/firebase";
import { signInWithEmailAndPassword } from "firebase/auth/web-extension";
import { CgProfile } from "react-icons/cg";
import ProfileMenu from "../auth/LogOutreal";
import { toggleTheme } from "../store/themeSlice";
import { CiSun } from "react-icons/ci";
import { FaMoon } from "react-icons/fa";
import style from '../styles/btn.module.scss'
const Navbar = () => {
  const dispatch = useDispatch();
  const showBox = useSelector((state) => state.ui.showBox);

  const loginUser = async (email, password) => {
    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password);

      return {
        user,
        role: user.email === "admin@gmail.com" ? "admin" : "user",
      };
    } catch (error) {
      console.error("Login error:", error.message);
      throw error;
    }
  };

  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const dispatchtheme = useDispatch();
  const theme = useSelector((state) => state.theme.mode);

  const handleLogout = async () => {
    await Logout(); // ✅ runs ONLY on click
  };
  return (
    <>
      <div className="navbar-container">
        <ul style={{ fontSize: "20px" }}>
          <button className="togglebtn" onClick={() => dispatch(toggleBox())}>
            <li>
              <span>
                {showBox ? <GoSidebarExpand /> : <GoSidebarCollapse />}
              </span>
            </li>
          </button>
          <li style={{ fontSize: "20px" }}>
            <span>
              <FiGrid />
            </span>
          </li>
          <li>
            <img src={image} alt="" />
            <p>Jira</p>
          </li>
        </ul>
        <div>
          <input placeholder="🔍  Search" type="text" />
          {
            <button
              className="togglebtn"
              onClick={() => dispatch(toggleModule())}
            >
              <span>
                <FiPlus />
              </span>
              Create
            </button>
          }
        </div>
        <ul>
          <li>
            <IoMdNotificationsOutline />
          </li>
          <li>
            <IoMdHelpCircleOutline />
          </li>
          <li>
            <LuSettings />
          </li>
          <div className="theme-wrapper" ref={dropdownRef}>
            {/* BUTTON */}
            <button
              className="profile-theme"
              onClick={() => setOpen((p) => !p)}
            >
              {theme === "dark" ? <CiSun /> : <FaMoon />}
            </button>

            {/* DROPDOWN */}
            {open && (
              <section className="theme-dropdown">
                <div 
                className={style["drop-down-option"]}
                onClick={handleLogout}
                >
                 Logout
                </div>

                <div
                className={style["drop-down-option"]}
                  onClick={() => dispatchtheme(toggleTheme())}
                >
                 {theme === "dark" ? <CiSun /> : <FaMoon />} Toggle theme
                </div>
              </section>
            )}
          </div>
        </ul>
      </div>
      <div
        style={{ paddingTop: "45px", position: "fixed" }}
        className="hr"
      ></div>
    </>
  );
};

export default Navbar;
