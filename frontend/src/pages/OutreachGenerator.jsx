import { useState } from 'react';
import { Send, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import EmailPreview from '../components/EmailPreview';
import LoadingDots from '../components/LoadingDots';
import { generateOutreach } from '../services/api';
import './OutreachGenerator.css';

const tones = [
  { value: 'consultative', label: '🤝 Consultative' },
  { value: 'formal', label: '👔 Formal' },
  { value: 'casual', label: '😊 Casual' },
  { value: 'challenger', label: '🔥 Challenger' },
];

export default function OutreachGenerator() {
  const [form, setForm] = useState({
    prospectName: '',
    company: '',
    role: '',
    context: '',
    productDescription: '',
    tone: 'consultative',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isFollowup, setIsFollowup] = useState(false);

  function updateForm(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleGenerate() {
    if (!form.prospectName.trim() || !form.company.trim()) return;
    setLoading(true);
    setError('');

    try {
      const response = await generateOutreach({
        ...form,
        isFollowup,
        previousEmail: isFollowup && result ? `${result.email.subject}\n\n${result.email.body}` : null,
      });
      setResult(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleRegenerate() {
    handleGenerate();
  }

  function handleFollowup() {
    setIsFollowup(true);
    handleGenerate();
  }

  return (
    <div className="outreach-generator">
      <div className="page-header">
        <h1 className="page-title">Outreach Generator</h1>
        <p className="page-description">
          Generate personalized cold emails and follow-ups tailored to your prospect
        </p>
      </div>

      <div className="feature-layout">
        {/* Form Panel */}
        <div className="outreach-form card">
          <h3 className="card-title mb-lg">
            <Sparkles size={16} />
            Prospect Details
          </h3>

          <div className="form-grid">
            <div className="input-group">
              <label className="input-label">Prospect Name *</label>
              <input
                className="input"
                value={form.prospectName}
                onChange={(e) => updateForm('prospectName', e.target.value)}
                placeholder="e.g., Sarah Chen"
              />
            </div>

            <div className="input-group">
              <label className="input-label">Company *</label>
              <input
                className="input"
                value={form.company}
                onChange={(e) => updateForm('company', e.target.value)}
                placeholder="e.g., Acme Corp"
              />
            </div>

            <div className="input-group">
              <label className="input-label">Role</label>
              <input
                className="input"
                value={form.role}
                onChange={(e) => updateForm('role', e.target.value)}
                placeholder="e.g., VP of Sales"
              />
            </div>

            <div className="input-group">
              <label className="input-label">Tone</label>
              <div className="tone-selector">
                {tones.map(({ value, label }) => (
                  <button
                    key={value}
                    className={`pill ${form.tone === value ? 'active' : ''}`}
                    onClick={() => updateForm('tone', value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="input-group span-full">
              <label className="input-label">Context / Research Notes</label>
              <textarea
                className="input"
                value={form.context}
                onChange={(e) => updateForm('context', e.target.value)}
                placeholder="Pain points, recent news, mutual connections, etc."
                rows={3}
              />
            </div>

            <div className="input-group span-full">
              <label className="input-label">Your Product Description</label>
              <textarea
                className="input"
                value={form.productDescription}
                onChange={(e) => updateForm('productDescription', e.target.value)}
                placeholder="Brief description of what you're selling"
                rows={2}
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              className="btn btn-primary btn-lg"
              onClick={handleGenerate}
              disabled={!form.prospectName.trim() || !form.company.trim() || loading}
            >
              {loading ? <Loader2 size={18} className="spin" /> : <Send size={18} />}
              {isFollowup ? 'Generate Follow-up' : 'Generate Email'}
            </button>
          </div>
        </div>

        {/* Result Panel */}
        <div className="outreach-result">
          {loading && (
            <div className="card">
              <LoadingDots text="Crafting your email" />
            </div>
          )}

          {error && (
            <div className="card" style={{ borderColor: 'var(--accent-red)' }}>
              <p style={{ color: 'var(--accent-red)' }}>⚠️ {error}</p>
            </div>
          )}

          {result && !loading && (
            <>
              <EmailPreview
                subject={result.email.subject}
                body={result.email.body}
              />

              {result.email.personalization_notes && (
                <div className="card animate-fade-in">
                  <h4 className="card-title mb-sm">💡 Personalization Notes</h4>
                  <p className="text-sm text-secondary">
                    {result.email.personalization_notes}
                  </p>
                </div>
              )}

              {result.alternative_subjects?.length > 0 && (
                <div className="card animate-fade-in">
                  <h4 className="card-title mb-sm">Alternative Subject Lines</h4>
                  <ul className="alt-subjects">
                    {result.alternative_subjects.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="result-actions">
                <button className="btn btn-secondary" onClick={handleRegenerate}>
                  <RefreshCw size={16} />
                  Regenerate
                </button>
                <button className="btn btn-secondary" onClick={handleFollowup}>
                  <Send size={16} />
                  Generate Follow-up
                </button>
              </div>
            </>
          )}

          {!result && !loading && !error && (
            <div className="card empty-state">
              <Send size={40} />
              <h3>Ready to craft</h3>
              <p>Fill in the prospect details and click Generate to create a personalized email.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
