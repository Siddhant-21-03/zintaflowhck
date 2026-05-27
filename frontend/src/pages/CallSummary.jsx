import { useState } from 'react';
import {
  FileText,
  Loader2,
  Copy,
  Check,
  ClipboardList,
  AlertTriangle,
  ListChecks,
  TrendingUp,
  Smile,
  ArrowRight,
  Download,
} from 'lucide-react';
import LoadingDots from '../components/LoadingDots';
import { summarizeCall } from '../services/api';
import { copyToClipboard, getSentimentColor } from '../utils/helpers';
import './CallSummary.css';

const SAMPLE_TRANSCRIPT = `Sales Rep: Hi Sarah, thanks for taking the time to chat today. I know you mentioned on your demo request that you're looking at solutions for your sales team.

Sarah (Prospect): Yes, absolutely. We've been growing fast — our team went from 5 to 25 reps in the past year, and honestly, our current processes aren't scaling well.

Sales Rep: That's great growth! What specific challenges are you running into with the larger team?

Sarah: The biggest pain point is visibility. I have no idea what's happening with deals until they either close or fall apart. Our CRM data is a mess because reps don't update it consistently.

Sales Rep: That's really common at your stage. How much time do you think reps spend on admin vs. actual selling?

Sarah: Probably 30-40% of their time is on non-selling activities. It's frustrating because we're hiring more people but not seeing proportional revenue growth.

Sales Rep: What would it mean for your business if you could reclaim even half of that time?

Sarah: Huge. We're targeting $10M ARR this year and we're at about $6M. Every hour matters.

Sales Rep: And in terms of timeline, when would you ideally want to have a solution in place?

Sarah: Yesterday, honestly. But realistically, we need something by Q3. We have a board meeting in September and I need to show improved metrics.

Sales Rep: Understood. And who else would be involved in evaluating this kind of tool?

Sarah: It would be me, our VP of Revenue Ops, and ultimately our CEO would sign off on anything over $50K.

Sales Rep: Great. Let me show you how we've helped similar companies in your space. I'll follow up with a tailored proposal by Thursday.

Sarah: That sounds good. I'm also looking at two other vendors, so the sooner the better.`;

export default function CallSummary() {
  const [transcript, setTranscript] = useState('');
  const [dealContext, setDealContext] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  async function handleSummarize() {
    if (!transcript.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await summarizeCall(transcript.trim(), dealContext.trim() || null);
      setResult(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCopyCRM() {
    if (result?.crm_notes) {
      await copyToClipboard(result.crm_notes);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function loadSample() {
    setTranscript(SAMPLE_TRANSCRIPT);
  }

  function handleExportMarkdown() {
    if (!result) return;
    const md = `# Call Summary\n\n${result.summary}\n\n## Key Points\n${result.key_points.map(p => `- ${p}`).join('\n')}\n\n## Pain Points\n${result.pain_points.map(p => `- ${p}`).join('\n')}\n\n## Next Steps\n${result.next_steps.map(s => `- ${s}`).join('\n')}\n\n## CRM Notes\n${result.crm_notes}`;
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'call_summary.md';
    a.click();
    URL.revokeObjectURL(url);
  }

  const sentimentEmoji = {
    very_positive: '🤩',
    positive: '😊',
    neutral: '😐',
    negative: '😟',
    very_negative: '😰',
  };

  return (
    <div className="call-summary">
      <div className="page-header">
        <h1 className="page-title">Call Summary & CRM Notes</h1>
        <p className="page-description">
          Paste a call transcript and get AI-extracted notes ready for your CRM
        </p>
      </div>

      {/* Input Section */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <FileText size={16} />
            Call Transcript
          </h3>
          <button className="btn btn-ghost btn-sm" onClick={loadSample}>
            Load Sample
          </button>
        </div>

        <textarea
          className="input transcript-input"
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder="Paste your call transcript here..."
          rows={8}
        />

        <div className="input-group mt-md">
          <label className="input-label">Deal Context (optional)</label>
          <input
            className="input"
            value={dealContext}
            onChange={(e) => setDealContext(e.target.value)}
            placeholder="e.g., Series B SaaS company, evaluating CRM solutions"
          />
        </div>

        <div className="form-actions mt-lg">
          <button
            className="btn btn-primary btn-lg"
            onClick={handleSummarize}
            disabled={!transcript.trim() || loading}
          >
            {loading ? <Loader2 size={18} className="spin" /> : <ClipboardList size={18} />}
            Summarize Call
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="card">
          <LoadingDots text="Analyzing transcript" />
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="card" style={{ borderColor: 'var(--accent-red)' }}>
          <p style={{ color: 'var(--accent-red)' }}>⚠️ {error}</p>
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div className="summary-results stagger-children">
          {/* Summary + Meta */}
          <div className="summary-meta grid-3">
            <div className="card meta-card">
              <div className="meta-label">Deal Stage</div>
              <div className="meta-value">
                <TrendingUp size={16} style={{ color: 'var(--accent-blue)' }} />
                {result.deal_stage?.replace(/_/g, ' ')}
              </div>
            </div>
            <div className="card meta-card">
              <div className="meta-label">Sentiment</div>
              <div className="meta-value" style={{ color: getSentimentColor(result.sentiment) }}>
                <span className="sentiment-emoji">{sentimentEmoji[result.sentiment] || '😐'}</span>
                {result.sentiment?.replace(/_/g, ' ')}
              </div>
            </div>
            <div className="card meta-card">
              <div className="meta-label">Action Items</div>
              <div className="meta-value">
                <ListChecks size={16} style={{ color: 'var(--accent-green)' }} />
                {result.action_items?.length || 0} items
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="card">
            <h3 className="card-title mb-sm">
              <Smile size={16} />
              Summary
            </h3>
            <p className="summary-text">{result.summary}</p>
          </div>

          {/* Key Points & Pain Points */}
          <div className="grid-2">
            {result.key_points?.length > 0 && (
              <div className="card">
                <h3 className="card-title mb-md">🎯 Key Points</h3>
                <ul className="bullet-list">
                  {result.key_points.map((p, i) => (
                    <li key={i}>
                      <ArrowRight size={12} style={{ color: 'var(--accent-blue)', minWidth: 12 }} />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.pain_points?.length > 0 && (
              <div className="card">
                <h3 className="card-title mb-md">
                  <AlertTriangle size={16} style={{ color: 'var(--accent-amber)' }} />
                  Pain Points
                </h3>
                <ul className="bullet-list">
                  {result.pain_points.map((p, i) => (
                    <li key={i}>
                      <ArrowRight size={12} style={{ color: 'var(--accent-amber)', minWidth: 12 }} />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Next Steps */}
          {result.next_steps?.length > 0 && (
            <div className="card">
              <h3 className="card-title mb-md">📅 Next Steps</h3>
              <ul className="bullet-list">
                {result.next_steps.map((s, i) => (
                  <li key={i}>
                    <ArrowRight size={12} style={{ color: 'var(--accent-green)', minWidth: 12 }} />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* CRM Notes */}
          {result.crm_notes && (
            <div className="card crm-card">
              <div className="card-header">
                <h3 className="card-title">📋 CRM-Ready Notes</h3>
                <div className="flex gap-sm">
                  <button
                    className={`btn btn-secondary btn-sm copy-btn ${copied ? 'copied' : ''}`}
                    onClick={handleCopyCRM}
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={handleExportMarkdown}>
                    <Download size={14} />
                    Export
                  </button>
                </div>
              </div>
              <pre className="crm-notes">{result.crm_notes}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
