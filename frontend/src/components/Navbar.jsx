import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { MdLogout } from "react-icons/md";
import { FaRegUserCircle } from "react-icons/fa";
import { useAuth } from "../context/auth";
import "./navbar.css";

const Navbar = ({ title }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.info("You have been signed out");
    navigate("/", { replace: true });
  };

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo" aria-hidden="true">
          ✓
        </span>
        <div className="navbar-heading">
          <span className="navbar-title">{title}</span>
          <span className="navbar-subtitle">TaskFlow workspace</span>
        </div>
      </div>

      <div className="navbar-actions">
        {user?.name && (
          <div className="navbar-user" title={user.email || user.name}>
            <FaRegUserCircle aria-hidden="true" />
            <span className="navbar-user-text">
              <strong>{user.name}</strong>
              <small>{user.role}</small>
            </span>
          </div>
        )}

        <button
          type="button"
          className="logout-btn"
          onClick={handleLogout}
          aria-label="Sign out"
          title="Sign out"
        >
          <MdLogout aria-hidden="true" />
          <span className="logout-label">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
