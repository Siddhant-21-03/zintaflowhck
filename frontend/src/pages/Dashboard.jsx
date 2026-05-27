import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Flame,
  Mail,
  FileText,
  ArrowRight,
  TrendingUp,
  MessageSquareMore,
  Search,
  ShieldAlert,
  Zap,
  Target,
  BarChart3,
} from 'lucide-react';
import { getStats } from '../services/api';
import './Dashboard.css';

const quickActions = [
  {
    label: 'Qualify a Lead',
    description: 'Start a BANT qualification chat',
    icon: MessageSquareMore,
    path: '/qualify',
    color: 'var(--accent-blue)',
  },
  {
    label: 'Research Prospect',
    description: 'Get AI-powered company intel',
    icon: Search,
    path: '/research',
    color: 'var(--accent-cyan)',
  },
  {
    label: 'Write Outreach',
    description: 'Generate personalized emails',
    icon: Mail,
    path: '/outreach',
    color: 'var(--accent-purple)',
  },
  {
    label: 'Handle Objection',
    description: 'Get AI coaching on objections',
    icon: ShieldAlert,
    path: '/objections',
    color: 'var(--accent-amber)',
  },
  {
    label: 'Summarize Call',
    description: 'Extract CRM-ready notes',
    icon: FileText,
    path: '/calls',
    color: 'var(--accent-green)',
  },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_leads: 0,
    qualified_pct: 0,
    emails_generated: 0,
    calls_summarized: 0,
    hot_leads: 0,
    warm_leads: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const data = await getStats();
      setStats(data);
    } catch (err) {
      console.log('Stats not available — backend may not be running');
    } finally {
      setLoading(false);
    }
  }

  const statCards = [
    {
      label: 'Total Leads',
      value: stats.total_leads,
      icon: Users,
      color: 'var(--accent-blue)',
      bg: 'rgba(59, 130, 246, 0.12)',
    },
    {
      label: 'Qualified Rate',
      value: `${stats.qualified_pct}%`,
      icon: Target,
      color: 'var(--accent-green)',
      bg: 'rgba(52, 211, 153, 0.12)',
    },
    {
      label: 'Emails Generated',
      value: stats.emails_generated,
      icon: Mail,
      color: 'var(--accent-purple)',
      bg: 'rgba(167, 139, 250, 0.12)',
    },
    {
      label: 'Calls Summarized',
      value: stats.calls_summarized,
      icon: FileText,
      color: 'var(--accent-cyan)',
      bg: 'rgba(34, 211, 238, 0.12)',
    },
  ];

  return (
    <div className="dashboard">
      {/* Hero Section */}
      <div className="dashboard-hero">
        <div className="hero-content">
          <div className="hero-badge">
            <Zap size={14} />
            <span>AI-Powered Sales Intelligence</span>
          </div>
          <h1 className="hero-title">
            Close deals <span className="gradient-text">faster</span> with AI
          </h1>
          <p className="hero-description">
            Your intelligent sales assistant — qualify leads, research prospects,
            craft outreach, handle objections, and summarize calls. All powered by AI.
          </p>
        </div>
        <div className="hero-visual">
          <div className="hero-orb orb-1"></div>
          <div className="hero-orb orb-2"></div>
          <div className="hero-orb orb-3"></div>
          <BarChart3 size={64} className="hero-icon" />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid-4 stagger-children">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card stat-card">
            <div className="stat-icon" style={{ background: bg, color }}>
              <Icon size={22} />
            </div>
            <div className="stat-value" style={{ color }}>{value}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="dashboard-section">
        <h2 className="section-title">
          <TrendingUp size={20} />
          Quick Actions
        </h2>
        <div className="quick-actions-grid stagger-children">
          {quickActions.map(({ label, description, icon: Icon, path, color }) => (
            <button
              key={path}
              className="quick-action-card card"
              onClick={() => navigate(path)}
            >
              <div className="qa-icon" style={{ background: `${color}15`, color }}>
                <Icon size={22} />
              </div>
              <div className="qa-content">
                <h3 className="qa-title">{label}</h3>
                <p className="qa-desc">{description}</p>
              </div>
              <ArrowRight size={16} className="qa-arrow" />
            </button>
          ))}
        </div>
      </div>

      {/* Pipeline Summary */}
      <div className="dashboard-section">
        <h2 className="section-title">
          <Flame size={20} />
          Lead Pipeline
        </h2>
        <div className="grid-3 stagger-children">
          <div className="card pipeline-card hot">
            <div className="pipeline-header">
              <Flame size={18} />
              <span>Hot Leads</span>
            </div>
            <div className="pipeline-value">{stats.hot_leads}</div>
            <div className="pipeline-bar">
              <div className="pipeline-fill hot" style={{ width: `${Math.min(stats.hot_leads * 20, 100)}%` }} />
            </div>
          </div>
          <div className="card pipeline-card warm">
            <div className="pipeline-header">
              <TrendingUp size={18} />
              <span>Warm Leads</span>
            </div>
            <div className="pipeline-value">{stats.warm_leads}</div>
            <div className="pipeline-bar">
              <div className="pipeline-fill warm" style={{ width: `${Math.min(stats.warm_leads * 20, 100)}%` }} />
            </div>
          </div>
          <div className="card pipeline-card total">
            <div className="pipeline-header">
              <Users size={18} />
              <span>Total Pipeline</span>
            </div>
            <div className="pipeline-value">{stats.total_leads}</div>
            <div className="pipeline-bar">
              <div className="pipeline-fill total" style={{ width: `${Math.min(stats.total_leads * 10, 100)}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
