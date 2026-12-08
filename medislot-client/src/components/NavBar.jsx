import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function NavBar() {
  const { token, user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">MediSlot</Link>
      <nav>
        {!token && <Link to="/">Login</Link>}
        {token && (
          <>
            <Link to="/book">Book</Link>
            <Link to="/my-appointments">My appointments</Link>
            {role === "doctor" && <Link to="/doctor">Doctor panel</Link>}
            <span className="nav-user">{user?.name}</span>
            <button className="btn btn-ghost" onClick={handleLogout}>Log out</button>
          </>
        )}
      </nav>
    </header>
  );
}
