import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import Player from './Player';

// No more props: Sidebar, Header and Player read what they need from Context
export default function AppLayout() {
  // on phones / small tablets the sidebar is a slide-in drawer
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // close the drawer whenever the page changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // close the drawer with Esc
  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [menuOpen]);

  return (
    <div className="app-container" style={appContainerStyle}>
      <div className="app-main-row" style={mainRowStyle}>
        <Sidebar open={menuOpen} />

        {menuOpen && (
          <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} />
        )}

        <div className="app-right-col" style={rightColumnStyle}>
          <Header onMenuClick={() => setMenuOpen((v) => !v)} menuOpen={menuOpen} />
          <div className="app-page-content" style={pageContentStyle}>
            <Outlet />
          </div>
        </div>
      </div>

      <Player />
    </div>
  );
}

// Styling
const appContainerStyle = {
  height: '100vh',
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: '#0F1E36',
};

const mainRowStyle = {
  display: 'flex',
  flex: 1,
  overflow: 'hidden',
  paddingBottom: '90px',
};

const rightColumnStyle = {
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  backgroundColor: '#16294A',
  borderRadius: '16px',
  margin: '8px 8px 8px 0',
};

const pageContentStyle = {
  flex: 1,
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
};
