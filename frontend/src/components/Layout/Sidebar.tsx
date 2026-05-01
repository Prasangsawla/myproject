import React, { useState } from 'react';
import './Sidebar.css';

interface NavItem {
  id: string;
  icon: string;
  label: string;
  badge?: number;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', icon: '▦', label: 'Dashboard' },
  { id: 'hcp', icon: '👤', label: 'HCP Module', badge: 3 },
  { id: 'log', icon: '✏️', label: 'Log Interaction' },
  { id: 'territory', icon: '🗺️', label: 'My Territory' },
  { id: 'calendar', icon: '📅', label: 'Calendar' },
  { id: 'samples', icon: '💊', label: 'Sample Tracker' },
  { id: 'reports', icon: '📊', label: 'Reports' },
];

interface Props {
  activeId: string;
  onNavigate: (id: string) => void;
}

const Sidebar: React.FC<Props> = ({ activeId, onNavigate }) => {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle cx="9" cy="9" r="8" stroke="white" strokeWidth="1.5"/>
            <circle cx="9" cy="9" r="3" fill="white"/>
            <path d="M9 3v2M9 13v2M3 9h2M13 9h2" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
        </div>
        <div>
          <div className="sidebar-brand-name">PharmaConnect</div>
          <div className="sidebar-brand-sub">Life Sciences CRM</div>
        </div>
      </div>

      <div className="sidebar-section-label">Menu</div>
      <nav className="sidebar-nav">
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            className={`sidebar-nav-item ${activeId === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="sidebar-nav-icon">{item.icon}</span>
            <span className="sidebar-nav-label">{item.label}</span>
            {item.badge && (
              <span className="sidebar-nav-badge">{item.badge}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-av">SR</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">Sarah Ramos</div>
            <div className="sidebar-user-role">Field Rep · North Territory</div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
