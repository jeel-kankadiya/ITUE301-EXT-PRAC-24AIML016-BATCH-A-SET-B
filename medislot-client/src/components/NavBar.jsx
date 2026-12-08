import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function NavBar() {
  const { token, user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const initial = (user?.name || "U").trim().charAt(0).toUpperCase();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
          <span>MediSlot</span>
        </Link>

        <nav>
          {!token && (
            <NavLink to="/" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              Login
            </NavLink>
          )}
          {token && (
            <>
              <NavLink to="/book" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
                Book
              </NavLink>
              <NavLink
                to="/my-appointments"
                className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
              >
                My appointments
              </NavLink>
              {role === "doctor" && (
                <NavLink to="/doctor" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
                  Doctor panel
                </NavLink>
              )}
              <span className="nav-divider" aria-hidden="true" />
              <div className="nav-profile">
                <span className="nav-avatar" aria-hidden="true">{initial}</span>
                <span className="nav-user">{user?.name}</span>
                <span className="role-chip">{role}</span>
              </div>
              <button className="btn btn-ghost" onClick={handleLogout}>
                Log out
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
