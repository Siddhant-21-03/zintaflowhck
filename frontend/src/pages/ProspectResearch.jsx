import { useState } from 'react';
import {
  Search,
  Building2,
  Newspaper,
  AlertTriangle,
  Users,
  Swords,
  Lightbulb,
  ExternalLink,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import LoadingDots from '../components/LoadingDots';
import { researchProspect } from '../services/api';
import './ProspectResearch.css';

export default function ProspectResearch() {
  const [company, setCompany] = useState('');
  const [context, setContext] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleResearch() {
    if (!company.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await researchProspect(company.trim(), context.trim() || null);
      setResult(response.result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleResearch();
  }

  const sections = result
    ? [
        {
          icon: Building2,
          title: 'Company Overview',
          content: result.company_overview,
          type: 'text',
          color: 'var(--accent-blue)',
        },
        {
          icon: Newspaper,
          title: 'Recent News',
          content: result.recent_news,
          type: 'list',
          color: 'var(--accent-cyan)',
        },
        {
          icon: AlertTriangle,
          title: 'Likely Pain Points',
          content: result.pain_points,
          type: 'list',
          color: 'var(--accent-amber)',
        },
        {
          icon: Users,
          title: 'Key People',
          content: result.key_people,
          type: 'list',
          color: 'var(--accent-purple)',
        },
        {
          icon: Swords,
          title: 'Competitors',
          content: result.competitors,
          type: 'list',
          color: 'var(--accent-red)',
        },
        {
          icon: Lightbulb,
          title: 'Sales Opportunities',
          content: result.opportunities,
          type: 'list',
          color: 'var(--accent-green)',
        },
      ]
    : [];

  return (
    <div className="prospect-research">
      <div className="page-header">
        <h1 className="page-title">Prospect Research</h1>
        <p className="page-description">
          AI-powered company intelligence for pre-call preparation
        </p>
      </div>

      {/* Search Bar */}
      <div className="research-search card">
        <div className="search-row">
          <div className="search-input-wrapper">
            <Search size={18} className="search-icon" />
            <input
              className="input search-input"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter company name (e.g., Stripe, Notion, Slack)"
              disabled={loading}
            />
          </div>
          <button
            className="btn btn-primary btn-lg"
            onClick={handleResearch}
            disabled={!company.trim() || loading}
          >
            {loading ? <Loader2 size={18} className="spin" /> : <Search size={18} />}
            Research
          </button>
        </div>
        <div className="search-context">
          <input
            className="input"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Optional: Add context (e.g., 'They recently raised Series B')"
            disabled={loading}
          />
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="research-loading card">
          <LoadingDots text="Researching company" />
          <div className="loading-steps">
            <div className="loading-step active">
              <div className="step-dot" />
              <span>Searching the web...</span>
            </div>
            <div className="loading-step">
              <div className="step-dot" />
              <span>Analyzing results...</span>
            </div>
            <div className="loading-step">
              <div className="step-dot" />
              <span>Extracting intelligence...</span>
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="card" style={{ borderColor: 'var(--accent-red)' }}>
          <p style={{ color: 'var(--accent-red)' }}>⚠️ {error}</p>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="research-results stagger-children">
          {sections
            .filter((s) => s.content && (Array.isArray(s.content) ? s.content.length > 0 : true))
            .map(({ icon: Icon, title, content, type, color }) => (
              <div key={title} className="card research-card">
                <div className="research-card-header">
                  <div className="research-card-icon" style={{ color, background: `${color}15` }}>
                    <Icon size={18} />
                  </div>
                  <h3>{title}</h3>
                </div>
                {type === 'text' ? (
                  <p className="research-text">{content}</p>
                ) : (
                  <ul className="research-list">
                    {content.map((item, i) => (
                      <li key={i}>
                        <ArrowRight size={12} style={{ color, minWidth: 12 }} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

          {/* Sources */}
          {result.sources && result.sources.length > 0 && (
            <div className="card">
              <h3 className="card-title mb-md">
                <ExternalLink size={16} />
                Sources
              </h3>
              <div className="sources-list">
                {result.sources.map((source, i) => (
                  <span key={i} className="source-tag">{source}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
