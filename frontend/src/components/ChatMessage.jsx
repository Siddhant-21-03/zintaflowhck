import { Bot, User } from 'lucide-react';
import './ChatMessage.css';

export default function ChatMessage({ role, content, isTyping = false }) {
  const isBot = role === 'assistant';

  return (
    <div className={`chat-message ${isBot ? 'bot' : 'user'} animate-fade-in`}>
      <div className="message-avatar">
        {isBot ? <Bot size={18} /> : <User size={18} />}
      </div>
      <div className="message-bubble">
        {isTyping ? (
          <div className="typing-indicator">
            <span></span>
            <span></span>
            <span></span>
          </div>
        ) : (
          <p className="message-text">{content}</p>
        )}
      </div>
    </div>
  );
}
