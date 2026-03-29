'use client';

import { useState, useEffect } from 'react';

export default function ThemeToggle() {
  const [theme, setTheme] = useState('dark');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  if (!mounted) return <div style={{ width: '60px', height: '32px' }} />;

  return (
    <div 
      onClick={toggleTheme}
      style={{
        width: '64px',
        height: '32px',
        background: theme === 'light' ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.1)',
        borderRadius: '20px',
        position: 'relative',
        cursor: 'pointer',
        border: '1px solid var(--surface-border)',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'flex',
        alignItems: 'center',
        padding: '4px'
      }}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {/* Track Icons */}
      <div style={{ position: 'absolute', left: '8px', fontSize: '12px', opacity: theme === 'light' ? 1 : 0.3, transition: '0.3s' }}>☀️</div>
      <div style={{ position: 'absolute', right: '8px', fontSize: '12px', opacity: theme === 'dark' ? 1 : 0.3, transition: '0.3s' }}>🌙</div>

      {/* Toggle Knob */}
      <div 
        style={{
          width: '24px',
          height: '24px',
          background: 'var(--surface-elevated)',
          borderRadius: '50%',
          boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
          transform: theme === 'light' ? 'translateX(0)' : 'translateX(32px)',
          transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <div style={{ 
          width: '12px', 
          height: '12px', 
          borderRadius: '50%', 
          background: theme === 'light' ? '#F59E0B' : '#818CF8',
          boxShadow: theme === 'light' ? '0 0 10px rgba(245, 158, 11, 0.5)' : '0 0 10px rgba(129, 140, 248, 0.5)',
          transition: 'all 0.4s ease'
        }} />
      </div>
    </div>
  );
}
