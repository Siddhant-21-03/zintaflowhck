import { useState } from 'react';
import { Copy, Check, Edit3 } from 'lucide-react';
import { copyToClipboard } from '../utils/helpers';
import './EmailPreview.css';

export default function EmailPreview({ subject, body, onEdit }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = `Subject: ${subject}\n\n${body}`;
    await copyToClipboard(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="email-preview card animate-fade-in">
      <div className="email-header">
        <div className="email-field">
          <span className="email-field-label">Subject:</span>
          <span className="email-field-value">{subject}</span>
        </div>
        <div className="email-actions">
          <button
            className={`btn btn-ghost btn-icon copy-btn ${copied ? 'copied' : ''}`}
            onClick={handleCopy}
            title="Copy email"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
          {onEdit && (
            <button
              className="btn btn-ghost btn-icon"
              onClick={onEdit}
              title="Edit email"
            >
              <Edit3 size={16} />
            </button>
          )}
        </div>
      </div>
      <div className="email-body">
        {body.split('\n').map((line, i) => (
          <p key={i}>{line || <br />}</p>
        ))}
      </div>
    </div>
  );
}
