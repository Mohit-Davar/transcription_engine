import React from 'react';
import { NavLink, Link } from 'react-router-dom';

function Header() {
  return (
    <header>
      <div className="app-container">
        <Link to="/" className="logo">
          Transcript<span>Engine</span>
        </Link>
        <nav className="nav-links">
          <NavLink 
            to="/" 
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
          >
            Archive
          </NavLink>
          <NavLink 
            to="/benchmark" 
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
          >
            Benchmarks
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Header;
