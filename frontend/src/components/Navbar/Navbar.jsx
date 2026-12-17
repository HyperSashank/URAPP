
import { useLocation, Link } from 'react-router-dom';
import { Bell, CalendarDays, Menu } from 'lucide-react';

import { useSelectedDate } from '../../context/SelectedDateContext';

import './Navbar.css';

const pageNames = {
  '/': 'Dashboard',
  '/finance': 'Finance',
  '/diet': 'Diet & Nutrition',
  '/exercise': 'Exercise & Fitness',
  '/content': 'Content Creation',
  '/messages': 'Log Messages',
  '/logs': 'Activity Logs',
  '/questionnaire': 'Questionnaire',
  '/profile': 'My Profile'
};

function Navbar({ onMobileMenu }) {
  const location = useLocation();

  const { selectedDate, setSelectedDate, today } =
    useSelectedDate();

  const currentPage =
    pageNames[location.pathname] || 'URAPP';

  const formattedDate = new Date(
    `${selectedDate}T00:00:00`
  ).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  return (
    <header className="topbar">

      <div className="topbar-left">
        <button
            className="mobile-menu-trigger"
            onClick={onMobileMenu}
            aria-label="Toggle navigation menu"
            aria-expanded={undefined}
        >
        <Menu size={21} />
        </button>

        <div>
          <h1>{currentPage}</h1>
          <p>Welcome to your personal space.</p>
        </div>
      </div>

      <div className="topbar-actions">

        <label className="topbar-date">
          <CalendarDays size={17} />

          <span>{formattedDate}</span>

          <input
            type="date"
            value={selectedDate}
            max={today}
            onChange={(e) => {
              if (e.target.value) {
                setSelectedDate(e.target.value);
              }
            }}
            aria-label="Select application date"
          />
        </label>

        <button
          className="notification-button"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={19} />
          <span className="notification-dot"></span>
        </button>

        <Link to="/profile" className="topbar-avatar">
          U
        </Link>

      </div>

    </header>
  );
}

export default Navbar;
