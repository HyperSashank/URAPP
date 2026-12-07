
import {
  Wallet,
  TrendingDown,
  Utensils,
  Dumbbell,
  Video,
  ArrowUpRight,
  Plus,
  Activity
} from 'lucide-react';

import { Link } from 'react-router-dom';

import './Dashboard.css';

const summaryCards = [
  {
    title: 'Available Balance',
    value: '₹ --',
    subtitle: 'Update your daily balance',
    icon: Wallet,
    color: 'saffron',
    path: '/finance'
  },
  {
    title: "Today's Spending",
    value: '₹ --',
    subtitle: 'Total expenses today',
    icon: TrendingDown,
    color: 'red',
    path: '/finance'
  },
  {
    title: 'Protein Intake',
    value: '-- g',
    subtitle: "Today's nutrition",
    icon: Utensils,
    color: 'green',
    path: '/diet'
  },
  {
    title: 'Workouts',
    value: '--',
    subtitle: "Today's exercise activity",
    icon: Dumbbell,
    color: 'blue',
    path: '/exercise'
  }
];

const quickActions = [
  { title: 'Add Expense', icon: Wallet, path: '/finance' },
  { title: 'Log Meal', icon: Utensils, path: '/diet' },
  { title: 'Log Workout', icon: Dumbbell, path: '/exercise' },
  { title: 'Add Content', icon: Video, path: '/content' }
];

function Dashboard() {
  return (
    <div className="dashboard">

      <section className="dashboard-welcome">
        <div>
          <div className="dashboard-eyebrow">
            <span className="welcome-dot"></span>
            YOUR PERSONAL SPACE
          </div>

          <h2>
            Welcome back<span className="welcome-saffron">.</span>
          </h2>

          <p>
            Keep track of your finances, health and everyday progress.
          </p>
        </div>

        <div className="dashboard-date">
          <Activity size={16} />
          <span>Daily overview</span>
        </div>
      </section>

      <section className="summary-grid">

        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <Link
              to={card.path}
              className={`summary-card glass-card ${card.color}`}
              key={card.title}
            >
              <div className="summary-card-top">
                <div className="summary-icon">
                  <Icon size={20} />
                </div>

                <ArrowUpRight size={17} className="summary-arrow" />
              </div>

              <p className="summary-title">{card.title}</p>

              <h3>{card.value}</h3>

              <span className="summary-subtitle">
                {card.subtitle}
              </span>
            </Link>
          );
        })}

      </section>

      <section className="dashboard-section">

        <div className="section-heading">
          <div>
            <h3>Quick Actions</h3>
            <p>Make a new entry in seconds.</p>
          </div>
        </div>

        <div className="quick-actions-grid">

          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                to={action.path}
                className="quick-action glass-card"
                key={action.title}
              >
                <div className="quick-action-icon">
                  <Icon size={19} />
                </div>

                <span>{action.title}</span>

                <Plus size={16} className="quick-action-plus" />
              </Link>
            );
          })}

        </div>

      </section>

      <section className="dashboard-section">

        <div className="section-heading">
          <div>
            <h3>Recent Activity</h3>
            <p>Your latest entries will appear here.</p>
          </div>

          <Link to="/logs" className="view-all-link">
            View all <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="recent-activity glass-card">

          <div className="empty-activity-icon">
            <Activity size={25} />
          </div>

          <h4>No activities yet</h4>

          <p>
            Your daily entries will automatically appear here
            once you start using URAPP.
          </p>

        </div>

      </section>

    </div>
  );
}

export default Dashboard;
