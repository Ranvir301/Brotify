import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={containerStyle} className="animate-fade-in not-found-container">
      <h1 style={titleStyle}>404</h1>
      <p style={textStyle}>This page does not exist.</p>
      <Link to="/" style={linkStyle}>Go back home</Link>
    </div>
  );
}

// Styling
const containerStyle = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
};

const titleStyle = {
  fontSize: '4rem',
  fontWeight: '900',
  color: '#F4A340',
  letterSpacing: '-1px',
};

const textStyle = {
  color: '#9FB3CE',
  margin: '8px 0 24px 0',
};

const linkStyle = {
  backgroundColor: '#F4A340',
  color: '#000',
  padding: '12px 28px',
  borderRadius: '24px',
  fontSize: '0.9rem',
  fontWeight: '700',
  textDecoration: 'none',
};
