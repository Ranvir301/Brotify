import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import Player from './Player';

// No more props: Sidebar, Header and Player read what they need from Context
export default function AppLayout() {
  return (
    <div style={appContainerStyle}>
      <div style={mainRowStyle}>
        <Sidebar />

        <div style={rightColumnStyle}>
          <Header />
          <div style={pageContentStyle}>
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
  width: '100vw',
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
