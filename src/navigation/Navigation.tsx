import React from 'react';
import { NavLink } from 'react-router-dom';
import './Navigation.css';

const Navigation: React.FC = () => {
  return (
    <nav className="navigation">
      <div className="nav-container">
        <div className="nav-brand">
          <h2>🛒 ShopAxis Support</h2>
        </div>
        <ul className="nav-links">
          <li>
            <NavLink 
              to="/support" 
              className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
            >
              Support
            </NavLink>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navigation;