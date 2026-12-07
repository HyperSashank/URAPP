
import { useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';

import {
  UserRound, LayoutDashboard, Wallet, Utensils,
  Dumbbell, Video, NotebookPen, History,
  ClipboardList, X, Settings
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';

import './ProfileMenu.css';

const menuItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Finance', path: '/finance', icon: Wallet },
  { name: 'Diet', path: '/diet', icon: Utensils },
  { name: 'Exercise', path: '/exercise', icon: Dumbbell },
  { name: 'Content Creation', path: '/content', icon: Video },
  { name: 'Log Messages', path: '/messages', icon: NotebookPen },
  { name: 'Unified Logs', path: '/logs', icon: History },
  { name: 'Questionnaire', path: '/questionnaire', icon: ClipboardList }
];

function ProfileMenu({ open, onToggle, onClose }) {
  const { user } = useAuth();

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const initials = (user?.fullName || 'URAPP')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <>
      {open && (
        <div
          className="profile-menu-backdrop"
          onClick={onClose}
        />
      )}

      <div className="floating-profile-container">

        {open && (
          <div className="floating-profile-panel">

            <div className="floating-profile-header">
              <div className="profile-avatar large">
                {user?.photo ? (
                  <img src={user.photo} alt="Profile" />
                ) : (
                  initials || 'U'
                )}
              </div>

              <div>
                <h3>{user?.fullName || 'My Profile'}</h3>
                <p>{user?.email || 'Personal account'}</p>
              </div>

              <button
                className="menu-close"
                onClick={onClose}
                type="button"
              >
                <X size={18} />
              </button>
            </div>

            <div className="floating-menu-links">
              {menuItems.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `floating-menu-link ${isActive ? 'active' : ''}`
                    }
                  >
                    <Icon size={17} />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </div>

            <Link
              to="/profile"
              className="floating-settings"
              onClick={onClose}
            >
              <Settings size={17} />
              <span>Profile & Settings</span>
            </Link>

          </div>
        )}

        <button
          className={`floating-profile-button ${open ? 'opened' : ''}`}
          onClick={onToggle}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X size={23} /> : <UserRound size={23} />}
        </button>

      </div>
    </>
  );
}

export default ProfileMenu;
