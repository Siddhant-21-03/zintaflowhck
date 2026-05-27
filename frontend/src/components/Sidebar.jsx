import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquareMore,
  Search,
  Mail,
  ShieldAlert,
  FileText,
  ChevronLeft,
  ChevronRight,
  Zap,
  Bot,
} from 'lucide-react';
import './Sidebar.css';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/qualify', label: 'Lead Qualifier', icon: MessageSquareMore },
  { path: '/research', label: 'Prospect Research', icon: Search },
  { path: '/outreach', label: 'Outreach Generator', icon: Mail },
  { path: '/objections', label: 'Objection Handler', icon: ShieldAlert },
  { path: '/calls', label: 'Call Summary', icon: FileText },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Bot size={22} />
        </div>
        {!collapsed && (
          <div className="logo-text">
            <span className="logo-name">SalesBot</span>
            <span className="logo-tagline">AI Intelligence</span>
          </div>
        )}
      </div>

      {/* Status indicator */}
      {!collapsed && (
        <div className="sidebar-status">
          <Zap size={12} />
          <span>AI Engine Active</span>
          <div className="status-dot" />
        </div>
      )}

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navItems.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
            title={collapsed ? label : undefined}
          >
            <div className="nav-icon">
              <Icon size={20} />
            </div>
            {!collapsed && <span className="nav-label">{label}</span>}
            {!collapsed && location.pathname === path && (
              <div className="nav-indicator" />
            )}
          </NavLink>
        ))}
      </nav>

      {/* Collapse toggle */}
      <button
        className="sidebar-toggle"
        onClick={() => setCollapsed(!collapsed)}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </aside>
  );
}
