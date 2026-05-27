import { useState, useRef, useEffect } from 'react';
import { Send, Save, RotateCcw, Sparkles } from 'lucide-react';
import ChatMessage from '../components/ChatMessage';
import ScoreGauge from '../components/ScoreGauge';
import { qualifyLead, saveLead } from '../services/api';
import './LeadQualifier.css';

const INITIAL_MESSAGE = {
  role: 'assistant',
  content: "Hi there! 👋 I'm your AI sales qualification assistant. I'd love to learn more about what brings you here today. Could you tell me a bit about yourself and your company?",
};

export default function LeadQualifier() {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [bantScore, setBantScore] = useState(null);
  const [status, setStatus] = useState('unqualified');
  const [summary, setSummary] = useState('');
  const [saved, setSaved] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend() {
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      // Send only the conversation messages (exclude the initial greeting for cleaner context)
      const apiMessages = newMessages.map(m => ({ role: m.role, content: m.content }));
      const response = await qualifyLead(apiMessages);

      setMessages(prev => [...prev, { role: 'assistant', content: response.reply }]);

      if (response.bant_score) {
        setBantScore(response.bant_score);
        setStatus(response.status);
      }
      if (response.summary) {
        setSummary(response.summary);
      }
    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: `Sorry, I encountered an error: ${error.message}. Please make sure the backend is running.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    try {
      await saveLead({
        status,
        bant_score: bantScore,
        summary,
        conversation: messages,
        created_at: new Date().toISOString(),
      });
      setSaved(true);
    } catch (error) {
      console.error('Save error:', error);
    }
  }

  function handleReset() {
    setMessages([INITIAL_MESSAGE]);
    setBantScore(null);
    setStatus('unqualified');
    setSummary('');
    setSaved(false);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  const statusLabel = {
    hot: '🔥 Hot Lead',
    warm: '🌤 Warm Lead',
    cold: '❄️ Cold Lead',
    unqualified: '⏳ Qualifying...',
  };

  return (
    <div className="lead-qualifier">
      <div className="page-header">
        <h1 className="page-title">Lead Qualifier</h1>
        <p className="page-description">
          Conversational AI that scores and qualifies inbound leads using BANT methodology
        </p>
      </div>

      <div className="feature-layout">
        {/* Chat Panel */}
        <div className="card chat-panel">
          <div className="chat-messages">
            {messages.map((msg, i) => (
              <ChatMessage key={i} role={msg.role} content={msg.content} />
            ))}
            {loading && <ChatMessage role="assistant" isTyping />}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-area">
            <input
              className="input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your response as the prospect..."
              disabled={loading}
            />
            <button
              className="btn btn-primary"
              onClick={handleSend}
              disabled={!input.trim() || loading}
            >
              <Send size={16} />
            </button>
          </div>
        </div>

        {/* Score Panel */}
        <div className="score-panel">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">
                <Sparkles size={16} />
                BANT Score
              </h3>
              <span className={`badge badge-${status === 'unqualified' ? 'neutral' : status}`}>
                {statusLabel[status]}
              </span>
            </div>

            {bantScore ? (
              <div className="bant-scores animate-fade-in">
                <div className="bant-grid">
                  <ScoreGauge label="Budget" score={bantScore.budget} size={70} />
                  <ScoreGauge label="Authority" score={bantScore.authority} size={70} />
                  <ScoreGauge label="Need" score={bantScore.need} size={70} />
                  <ScoreGauge label="Timeline" score={bantScore.timeline} size={70} />
                </div>
                <div className="overall-score">
                  <ScoreGauge label="Overall" score={bantScore.overall} size={100} />
                </div>
              </div>
            ) : (
              <div className="bant-placeholder">
                <p>Continue the conversation to see BANT scores appear here.</p>
                <p className="text-xs text-secondary mt-sm">
                  Scores update after 2+ exchanges.
                </p>
              </div>
            )}
          </div>

          {summary && (
            <div className="card animate-fade-in">
              <h3 className="card-title mb-sm">Summary</h3>
              <p className="text-sm text-secondary">{summary}</p>
            </div>
          )}

          <div className="score-actions">
            <button
              className="btn btn-primary w-full"
              onClick={handleSave}
              disabled={!bantScore || saved}
            >
              <Save size={16} />
              {saved ? 'Lead Saved!' : 'Save Lead'}
            </button>
            <button className="btn btn-secondary w-full" onClick={handleReset}>
              <RotateCcw size={16} />
              New Conversation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
