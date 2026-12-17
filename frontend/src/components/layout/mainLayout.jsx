
import { useState } from 'react';

import Sidebar from '../Sidebar/Sidebar';
import Navbar from '../Navbar/Navbar';
import OfflineNotice from '../common/offlineNotice';
import './mainLayout.css';

function MainLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen((previous) => !previous);
  };

  return (
    <div className="app-layout">

      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileMenuOpen}
        onNavigate={closeMobileMenu}
      />

      {mobileMenuOpen && (
        <div
          className="mobile-sidebar-overlay"
          onClick={closeMobileMenu}
        />
      )}

      <div className={`main-area ${collapsed ? 'sidebar-is-collapsed' : ''}`}>

        <Navbar onMobileMenu={toggleMobileMenu} />

        <main className="page-content">
          {children}
        </main>

      </div>

      <OfflineNotice />

    </div>
  );
}

export default MainLayout;
