import { useState, useEffect, useRef } from 'react';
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
  Activity,
  Wifi,
  WifiOff,
  Clock,
} from 'lucide-react';
import { getStats, healthCheck, getLeads, getCallSummaries } from '../services/api';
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

// ─── Animated Counter ────────────────────────────────────────────────────────

function AnimatedCounter({ value, duration = 1200 }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const isPercentage = typeof value === 'string' && value.endsWith('%');
    const target = isPercentage ? parseInt(value) : Number(value) || 0;

    if (target === 0) {
      setDisplay(isPercentage ? '0%' : 0);
      return;
    }

    let start = 0;
    const startTime = performance.now();

    function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);

      setDisplay(isPercentage ? `${current}%` : current);

      if (progress < 1) {
        ref.current = requestAnimationFrame(tick);
      }
    }

    ref.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(ref.current);
  }, [value, duration]);

  return <>{display}</>;
}

// ─── Main Component ──────────────────────────────────────────────────────────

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
  const [backendOnline, setBackendOnline] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    checkHealth();
    loadStats();
    loadRecentActivity();
  }, []);

  async function checkHealth() {
    try {
      await healthCheck();
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  }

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

  async function loadRecentActivity() {
    try {
      const [leadsRes, callsRes] = await Promise.allSettled([
        getLeads(),
        getCallSummaries(),
      ]);

      const activities = [];

      if (leadsRes.status === 'fulfilled' && leadsRes.value?.leads) {
        leadsRes.value.leads.slice(0, 3).forEach((lead) => {
          activities.push({
            type: 'lead',
            icon: Users,
            color: 'var(--accent-blue)',
            title: `Lead qualified — ${lead.status || 'unknown'}`,
            subtitle: lead.summary || 'BANT qualification completed',
            time: lead.created_at,
          });
        });
      }

      if (callsRes.status === 'fulfilled' && callsRes.value?.summaries) {
        callsRes.value.summaries.slice(0, 3).forEach((call) => {
          activities.push({
            type: 'call',
            icon: FileText,
            color: 'var(--accent-green)',
            title: `Call summarized — ${call.deal_stage?.replace(/_/g, ' ') || 'unknown'}`,
            subtitle: call.summary || 'Call notes extracted',
            time: call.created_at,
          });
        });
      }

      // Sort by time descending
      activities.sort((a, b) => {
        if (!a.time || !b.time) return 0;
        return new Date(b.time) - new Date(a.time);
      });

      setRecentActivity(activities.slice(0, 5));
    } catch {
      // Activities are optional — no error needed
    }
  }

  function formatTimeAgo(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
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

      {/* Connection Status */}
      {backendOnline !== null && (
        <div className={`connection-status ${backendOnline ? 'online' : 'offline'}`}>
          {backendOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
          <span>
            {backendOnline
              ? 'Backend connected — AI services active'
              : 'Backend offline — start the server on port 8000'}
          </span>
          <div className={`status-indicator ${backendOnline ? 'active' : ''}`} />
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid-4 stagger-children">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card stat-card">
            <div className="stat-icon" style={{ background: bg, color }}>
              <Icon size={22} />
            </div>
            <div className="stat-value" style={{ color }}>
              <AnimatedCounter value={value} />
            </div>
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

      {/* Recent Activity */}
      <div className="dashboard-section">
        <h2 className="section-title">
          <Activity size={20} />
          Recent Activity
        </h2>
        {recentActivity.length > 0 ? (
          <div className="activity-feed stagger-children">
            {recentActivity.map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="card activity-item">
                  <div
                    className="activity-icon"
                    style={{ color: item.color, background: `${item.color}15` }}
                  >
                    <Icon size={16} />
                  </div>
                  <div className="activity-content">
                    <div className="activity-title">{item.title}</div>
                    <div className="activity-subtitle">{item.subtitle}</div>
                  </div>
                  <div className="activity-time">
                    <Clock size={12} />
                    <span>{formatTimeAgo(item.time)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="card activity-empty">
            <Activity size={24} />
            <p>No recent activity yet. Start qualifying leads or summarizing calls!</p>
          </div>
        )}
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
            <div className="pipeline-value">
              <AnimatedCounter value={stats.hot_leads} />
            </div>
            <div className="pipeline-bar">
              <div className="pipeline-fill hot" style={{ width: `${Math.min(stats.hot_leads * 20, 100)}%` }} />
            </div>
          </div>
          <div className="card pipeline-card warm">
            <div className="pipeline-header">
              <TrendingUp size={18} />
              <span>Warm Leads</span>
            </div>
            <div className="pipeline-value">
              <AnimatedCounter value={stats.warm_leads} />
            </div>
            <div className="pipeline-bar">
              <div className="pipeline-fill warm" style={{ width: `${Math.min(stats.warm_leads * 20, 100)}%` }} />
            </div>
          </div>
          <div className="card pipeline-card total">
            <div className="pipeline-header">
              <Users size={18} />
              <span>Total Pipeline</span>
            </div>
            <div className="pipeline-value">
              <AnimatedCounter value={stats.total_leads} />
            </div>
            <div className="pipeline-bar">
              <div className="pipeline-fill total" style={{ width: `${Math.min(stats.total_leads * 10, 100)}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
