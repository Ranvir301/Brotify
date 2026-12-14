import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import logoIcon from '../assets/icons/logo.svg';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { user, login } = useAuth();
  const [errorMessage, setErrorMessage] = useState('');

  if (user) return <Navigate to="/" replace />;

  const handleLogin = () => {
    setErrorMessage('');

    login()
      .then(() => {
        
      })
      .catch((err) => {
        setErrorMessage(err.message);
      });
  };
  return (
    <div style={containerStyle}>
      <div style={cardStyle} className="glass-card animate-fade-in">

        <div style={logoWrapperStyle}>
          <img src={logoIcon} alt="Brotify" width="50" height="50" />
          <span style={logoTextStyle}>Brotify</span>
        </div>

        <h2 style={titleStyle}>Log in to continue</h2>

        {errorMessage && (
          <div style={errorBannerStyle}>
            {errorMessage}
          </div>
        )}

        <button
          onClick={handleLogin}
          style={{ ...submitBtnStyle, width: '100%' }}
          className="transition-all"
        >
          Continue with Spotify
        </button>

        <div style={dividerStyle} />

        <div style={demoAccountPanelStyle}>
          <div style={demoHeaderStyle}>Before you start</div>
          <div style={demoRowStyle}>
            <span style={{fontWeight: '700'}}>Playback:</span>
            <span style={{color: '#F4A340'}}>Spotify Premium required</span>
          </div>
          <div style={demoRowStyle}>
            <span style={{fontWeight: '700'}}>Admin Panel:</span>
            <span style={{color: '#9FB3CE'}}>Only for approved Spotify IDs</span>
          </div>
        </div>

      </div>
    </div>
  );
}

// Styling
const containerStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100vh',
  width: '100vw',
  backgroundColor: '#0F1E36',
  backgroundImage: 'radial-gradient(circle at top right, rgba(244, 163, 64, 0.18), transparent 60%)',
};

const cardStyle = {
  width: '420px',
  padding: '40px 32px',
  borderRadius: '12px',
  boxShadow: '0 16px 40px rgba(0,0,0,0.8)',
  display: 'flex',
  flexDirection: 'column',
  textAlign: 'center',
};

const logoWrapperStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '10px',
  marginBottom: '24px',
};

const logoTextStyle = {
  fontSize: '1.8rem',
  fontWeight: '800',
  letterSpacing: '-1px',
};

const titleStyle = {
  fontSize: '1.4rem',
  fontWeight: '800',
  marginBottom: '24px',
  color: '#fff',
  letterSpacing: '-0.3px',
};

const errorBannerStyle = {
  backgroundColor: 'rgba(255, 77, 77, 0.12)',
  border: '1px solid #ff4d4d',
  color: '#ff9999',
  padding: '10px 14px',
  borderRadius: '10px',
  fontSize: '0.82rem',
  fontWeight: '600',
  marginBottom: '20px',
  textAlign: 'left',
};

const submitBtnStyle = {
  backgroundColor: '#F4A340',
  color: '#000',
  border: 'none',
  padding: '14px',
  borderRadius: '30px',
  fontSize: '0.9rem',
  fontWeight: '700',
  cursor: 'pointer',
  marginTop: '10px',
};

const dividerStyle = {
  height: '1px',
  backgroundColor: '#2A4166',
  margin: '24px 0',
};

const demoAccountPanelStyle = {
  marginTop: '24px',
  backgroundColor: '#1b1b1b',
  borderRadius: '12px',
  padding: '12px',
  fontSize: '0.8rem',
  textAlign: 'left',
  border: '1px solid #2A4166',
};

const demoHeaderStyle = {
  fontWeight: '700',
  color: '#9FB3CE',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  marginBottom: '6px',
  fontSize: '0.72rem',
};

const demoRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  marginTop: '4px',
};

  
          
  





