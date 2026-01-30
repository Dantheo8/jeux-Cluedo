import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/navigation.css';

function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleLogout = () => {
    logout();
    setIsOpen(false);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* Bouton hamburger */}
      <button 
        className={`hamburger-button ${isOpen ? 'open' : ''}`}
        onClick={toggleMenu}
        aria-label="Menu"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      {/* Overlay pour fermer le menu en cliquant à l'extérieur */}
      {isOpen && <div className="menu-overlay" onClick={closeMenu}></div>}

      {/* Menu latéral */}
      <nav className={`side-menu ${isOpen ? 'open' : ''}`}>
        <div className="menu-header">
          <h2 className="menu-title">CLUEDO</h2>
          {user && (
            <p className="menu-user">{user.email}</p>
          )}
        </div>

        <ul className="menu-list">
          <li>
            <Link to="/games" onClick={closeMenu}>
              <span className="menu-icon">🎮</span>
              Parties en cours
            </Link>
          </li>
          <li>
            <button onClick={handleLogout} className="logout-button">
              <span className="menu-icon">🚪</span>
              Se déconnecter
            </button>
          </li>
        </ul>

        <div className="menu-footer">
          <p>Version 1.0</p>
        </div>
      </nav>
    </>
  );
}

export default Navigation;
