import { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Send,
  Loader2,
  Target,
  MessageSquare,
  Lightbulb,
  HelpCircle,
  ChevronRight,
} from 'lucide-react';
import LoadingDots from '../components/LoadingDots';
import { handleObjection, getObjectionCategories } from '../services/api';
import './ObjectionHandler.css';

export default function ObjectionHandler() {
  const [objection, setObjection] = useState('');
  const [context, setContext] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    try {
      const data = await getObjectionCategories();
      setCategories(data.categories || []);
    } catch {
      // Use default categories if backend is not running
      setCategories([
        { id: 'price', label: 'Too Expensive', examples: ["It's too expensive"] },
        { id: 'timing', label: 'Not the Right Time', examples: ['Not right now'] },
        { id: 'competition', label: 'Using a Competitor', examples: ['We already use X'] },
        { id: 'authority', label: 'Not the Decision Maker', examples: ['I need to talk to my boss'] },
        { id: 'need', label: "Don't See the Need", examples: ["We don't need this"] },
        { id: 'trust', label: 'Trust Concerns', examples: ["I've never heard of you"] },
      ]);
    }
  }

  function selectCategory(cat) {
    setSelectedCategory(cat.id);
    if (cat.examples && cat.examples.length > 0) {
      setObjection(cat.examples[0]);
    }
  }

  async function handleSubmit() {
    if (!objection.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await handleObjection({
        objection: objection.trim(),
        category: selectedCategory,
        context: context.trim() || null,
      });
      setResult(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function getConfidenceClass(score) {
    if (score >= 75) return 'high';
    if (score >= 50) return 'medium';
    return 'low';
  }

  return (
    <div className="objection-handler">
      <div className="page-header">
        <h1 className="page-title">Objection Handler</h1>
        <p className="page-description">
          AI-powered responses to common sales objections — instantly get the best comeback
        </p>
      </div>

      {/* Category Quick-Select */}
      <div className="card">
        <h3 className="card-title mb-md">
          <Target size={16} />
          Common Objections
        </h3>
        <div className="pill-group">
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`pill ${selectedCategory === cat.id ? 'active' : ''}`}
              onClick={() => selectCategory(cat)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="feature-layout">
        {/* Input Panel */}
        <div className="objection-input card">
          <div className="input-group">
            <label className="input-label">What did the prospect say?</label>
            <textarea
              className="input"
              value={objection}
              onChange={(e) => setObjection(e.target.value)}
              placeholder={`e.g., "It's too expensive for our budget right now"`}
              rows={3}
            />
          </div>

          <div className="input-group mt-md">
            <label className="input-label">Deal Context (optional)</label>
            <textarea
              className="input"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Any relevant context about the deal, product, or prospect"
              rows={2}
            />
          </div>

          <button
            className="btn btn-primary btn-lg mt-lg w-full"
            onClick={handleSubmit}
            disabled={!objection.trim() || loading}
          >
            {loading ? <Loader2 size={18} className="spin" /> : <ShieldAlert size={18} />}
            Handle Objection
          </button>
        </div>

        {/* Result Panel */}
        <div className="objection-result">
          {loading && (
            <div className="card">
              <LoadingDots text="Analyzing objection" />
            </div>
          )}

          {error && (
            <div className="card" style={{ borderColor: 'var(--accent-red)' }}>
              <p style={{ color: 'var(--accent-red)' }}>⚠️ {error}</p>
            </div>
          )}

          {result && !loading && (
            <div className="result-cards stagger-children">
              {/* Strategy */}
              <div className="card">
                <div className="result-header">
                  <h3 className="card-title">
                    <Target size={16} style={{ color: 'var(--accent-blue)' }} />
                    Strategy
                  </h3>
                  <span className={`badge badge-${result.category === 'price' ? 'hot' : result.category === 'timing' ? 'warm' : 'cold'}`}>
                    {result.category}
                  </span>
                </div>
                <p className="text-sm text-secondary mt-sm">{result.strategy}</p>
              </div>

              {/* Recommended Response */}
              <div className="card recommended-card">
                <h3 className="card-title mb-sm">
                  <MessageSquare size={16} style={{ color: 'var(--accent-green)' }} />
                  Recommended Response
                </h3>
                <div className="recommended-text">
                  "{result.recommended_response}"
                </div>
              </div>

              {/* Confidence */}
              <div className="card">
                <h3 className="card-title mb-sm">Confidence</h3>
                <div className="confidence-meter">
                  <div className="confidence-bar">
                    <div
                      className={`confidence-fill ${getConfidenceClass(result.confidence)}`}
                      style={{ width: `${result.confidence}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold">{result.confidence}%</span>
                </div>
              </div>

              {/* Supporting Points */}
              {result.supporting_points?.length > 0 && (
                <div className="card">
                  <h3 className="card-title mb-md">
                    <Lightbulb size={16} style={{ color: 'var(--accent-amber)' }} />
                    Supporting Points
                  </h3>
                  <ul className="supporting-list">
                    {result.supporting_points.map((point, i) => (
                      <li key={i}>
                        <ChevronRight size={14} />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Alternative Responses */}
              {result.alternative_responses?.length > 0 && (
                <div className="card">
                  <h3 className="card-title mb-md">
                    <MessageSquare size={16} style={{ color: 'var(--accent-purple)' }} />
                    Alternative Responses
                  </h3>
                  <div className="alt-responses">
                    {result.alternative_responses.map((resp, i) => (
                      <div key={i} className="alt-response">
                        <span className="alt-num">{i + 1}</span>
                        <p>"{resp}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Follow-up Question */}
              {result.follow_up_question && (
                <div className="card">
                  <h3 className="card-title mb-sm">
                    <HelpCircle size={16} style={{ color: 'var(--accent-cyan)' }} />
                    Follow-up Question
                  </h3>
                  <p className="follow-up-text">"{result.follow_up_question}"</p>
                </div>
              )}
            </div>
          )}

          {!result && !loading && !error && (
            <div className="card empty-state">
              <ShieldAlert size={40} />
              <h3>Ready to handle objections</h3>
              <p>Select a common objection or type one in, and get AI-powered coaching on the best response.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
