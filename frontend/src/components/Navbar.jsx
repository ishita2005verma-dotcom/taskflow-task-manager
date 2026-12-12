import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const loggedIn = Boolean(localStorage.getItem("token"));
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  return (
    <header className="navbar">
      <Link to="/" className="brand"><span className="brand-mark">✓</span> TaskFlow</Link>
      <nav>
        {loggedIn ? (
          <button className="button button-ghost nav-button" onClick={logout}>Log out</button>
        ) : (
          <>
            <Link className="nav-link" to="/login">Log in</Link>
            <Link className="button button-primary nav-button" to="/register">Get started</Link>
          </>
        )}
      </nav>
    </header>
  );
}
