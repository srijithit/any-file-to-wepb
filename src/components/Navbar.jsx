import React from 'react';
import { Zap, ShieldCheck, Sun, Moon, Sparkles } from 'lucide-react';

export const Navbar = ({ theme, toggleTheme }) => {
  return (
    <header className="navbar">
      <div className="brand">
        <div className="brand-icon">
          <Zap size={24} />
        </div>
        <div className="brand-title">
          WebPify
          <span className="badge-tag">Pro</span>
        </div>
      </div>

      <div className="nav-actions">
        <div className="privacy-pill" title="All processing happens on your device. Zero server uploads.">
          <ShieldCheck size={16} />
          <span>100% Private Client-Side</span>
        </div>

        <button 
          className="theme-toggle-btn" 
          onClick={toggleTheme}
          aria-label="Toggle Dark/Light Mode"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
    </header>
  );
};
