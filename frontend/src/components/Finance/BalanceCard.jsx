
import {
  Wallet,
  TrendingDown,
  CalendarDays,
  IndianRupee
} from 'lucide-react';

import './BalanceCard.css';

function BalanceCard({ balance, todaySpent, monthSpent, totalSpent, onUpdate }) {
  return (
    <div className="finance-overview">

      <div className="balance-main-card">
        <div className="balance-card-header">
          <div>
            <span className="finance-label">AVAILABLE BALANCE</span>
            <h2>₹{Number(balance).toLocaleString('en-IN')}</h2>
          </div>

          <div className="finance-icon red-icon">
            <Wallet size={23} />
          </div>
        </div>

        <p className="balance-description">
          Your manually updated available balance
        </p>

        <button className="update-balance-btn" onClick={onUpdate}>
          <IndianRupee size={15} />
          Update Balance
        </button>
      </div>

      <div className="finance-stat-card">
        <div className="finance-stat-icon red-icon">
          <TrendingDown size={20} />
        </div>

        <span>Today's Spending</span>
        <h3>₹{Number(todaySpent).toLocaleString('en-IN')}</h3>
        <small>Expenses recorded today</small>
      </div>

      <div className="finance-stat-card">
        <div className="finance-stat-icon cyan-icon">
          <CalendarDays size={20} />
        </div>

        <span>Monthly Spending</span>
        <h3>₹{Number(monthSpent).toLocaleString('en-IN')}</h3>
        <small>Current calendar month</small>
      </div>

      <div className="finance-stat-card">
        <div className="finance-stat-icon violet-icon">
          <Wallet size={20} />
        </div>

        <span>Selected Day Spending</span>
        <h3>₹{Number(totalSpent).toLocaleString('en-IN')}</h3>
        <small>All recorded expenses</small>
      </div>

    </div>
  );
}

export default BalanceCard;
