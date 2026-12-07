
import { useEffect, useState } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';

import './OfflineNotice.css';

function OfflineNotice() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="offline-screen">
      <div className="offline-content">

        <div className="offline-icon-wrapper">
          <div className="offline-pulse"></div>
          <div className="offline-icon">
            <WifiOff size={38} strokeWidth={1.6} />
          </div>
        </div>

        <div className="offline-accent-line"></div>

        <h2>No Internet Connection</h2>

        <p>
          It looks like your internet connection is unavailable.
          Please reconnect to continue using URAPP.
        </p>

        <div className="offline-status">
          <span className="offline-status-dot"></span>
          YOU ARE CURRENTLY OFFLINE
        </div>

        <div className="offline-waiting">
          <RefreshCw size={14} className="offline-spin" />
          <span>Waiting for connection...</span>
        </div>

        <div className="offline-brand">URAPP<span>.</span></div>

      </div>
    </div>
  );
}

export default OfflineNotice;
