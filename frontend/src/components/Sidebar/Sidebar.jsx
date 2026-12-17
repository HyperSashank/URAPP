
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Wallet,
  Utensils,
  Dumbbell,
  Video,
  NotebookPen,
  History,
  ClipboardList,
  UserRound,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react';

import './Sidebar.css';

const navigationItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Finance', path: '/finance', icon: Wallet },
  { name: 'Diet', path: '/diet', icon: Utensils },
  { name: 'Exercise', path: '/exercise', icon: Dumbbell },
  { name: 'Content Creation', path: '/content', icon: Video },
  { name: 'Log Messages', path: '/logs', icon: NotebookPen },
  { name: 'UR data', path: '/ur-data', icon: History },
  { name: 'Questionnaire', path: '/questionnaire', icon: ClipboardList }
];

function Sidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  onNavigate
}) {
  return (
    <aside
      className={`sidebar
        ${collapsed ? 'sidebar-collapsed' : ''}
        ${mobileOpen ? 'sidebar-mobile-open' : ''}
      `}
    >
      <div className="sidebar-brand">
        <div className="brand-symbol">
          <Sparkles size={21} />
        </div>

        {!collapsed && (
          <div className="brand-text">
            <h2>URAPP<span>.</span></h2>
            <p>YOUR PERSONAL SPACE</p>
          </div>
        )}
      </div>

      <div className="sidebar-section-label">
        {!collapsed && 'WORKSPACE'}
      </div>

      <nav className="sidebar-navigation">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={onNavigate}
              title={collapsed ? item.name : undefined}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={19} strokeWidth={1.8} />

              {!collapsed && (
                <span>{item.name}</span>
              )}

              {item.name === 'Questionnaire' && !collapsed && (
                <span className="coming-soon">SOON</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-profile">
          <div className="profile-avatar">U</div>

          {!collapsed && (
            <div className="profile-info">
              <h4>My Profile</h4>
              <p>Personal account</p>
            </div>
          )}

          {!collapsed && (
            <NavLink
              to="/profile"
              className="profile-settings"
              onClick={onNavigate}
            >
              <UserRound size={17} />
            </NavLink>
          )}
        </div>

        <button
          className="sidebar-collapse"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed
            ? <ChevronRight size={18} />
            : <ChevronLeft size={18} />
          }

          {!collapsed && <span>Collapse sidebar</span>}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
