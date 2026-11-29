import { NavLink } from "react-router-dom";
import "../styles/Navbar.css";
function Navbar() {
  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-logo">
        SWAPP
      </NavLink>

      <div className="navbar-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/items">Items</NavLink>
        <NavLink to="/services">Services</NavLink>
        <NavLink to="/requests">Requests</NavLink>
      </div>

      <div className="navbar-auth">
        <NavLink to="/login">Login</NavLink>
        <NavLink to="/signup" className="signup-link">
          Sign up
        </NavLink>
      </div>
    </nav>
  );
}

export default Navbar;