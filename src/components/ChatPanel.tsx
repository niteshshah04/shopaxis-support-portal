import React, { useState, useRef, useEffect } from 'react';
import {
  Stack,
  TextField,
  PrimaryButton,
  Text,
  Spinner,
  SpinnerSize,
  MessageBar,
  MessageBarType,
} from '@fluentui/react';
import { sendChatMessage } from '../services/shopAxisApi';

interface ChatMessage {
  role: 'user' | 'agent';
  text: string;
}

const ChatPanel: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'agent', text: 'Hello! I\'m the ShopAxis AI assistant. I can help with order status, returns, delivery rescheduling, and refund tracking. How can I help you today?' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [error, setError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    setInput('');
    setError('');
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setLoading(true);

    try {
      const res = await sendChatMessage(text, sessionId);
      setSessionId(res.sessionId);
      setMessages((prev) => [...prev, { role: 'agent', text: res.reply }]);

      if (res.escalated) {
        setMessages((prev) => [
          ...prev,
          { role: 'agent', text: '⚠️ This session has been escalated to a human agent.' },
        ]);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to send message.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Stack tokens={{ childrenGap: 12 }}>
      <Text variant="large" styles={{ root: { fontWeight: 600, color: '#1a1a2e' } }}>
        💬 AI Chat Assistant
      </Text>

      {/* Messages */}
      <div
        style={{
          border: '1px solid #e8e8e8',
          borderRadius: 12,
          padding: 20,
          height: 380,
          overflowY: 'auto',
          backgroundColor: '#f9fafb',
        }}
      >
        <Stack tokens={{ childrenGap: 12 }}>
          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}
            >
              <div
                style={{
                  backgroundColor: msg.role === 'user' ? '#0078d4' : '#fff',
                  color: msg.role === 'user' ? '#fff' : '#333',
                  borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  padding: '10px 16px',
                  maxWidth: '75%',
                  wordBreak: 'break-word',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                  border: msg.role === 'agent' ? '1px solid #e8e8e8' : 'none',
                  lineHeight: 1.5,
                  fontSize: 14,
                }}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ alignSelf: 'flex-start' }}>
              <Spinner size={SpinnerSize.small} label="Thinking..." />
            </div>
          )}
          <div ref={messagesEndRef} />
        </Stack>
      </div>

      {/* Input */}
      <Stack horizontal tokens={{ childrenGap: 8 }}>
        <Stack.Item grow>
          <TextField
            placeholder="Type your message..."
            value={input}
            onChange={(_, v) => setInput(v || '')}
            onKeyDown={handleKeyDown}
            disabled={loading}
            multiline={false}
          />
        </Stack.Item>
        <PrimaryButton
          text="Send"
          onClick={handleSend}
          disabled={loading || !input.trim()}
          iconProps={{ iconName: 'Send' }}
        />
      </Stack>

      {error && (
        <MessageBar messageBarType={MessageBarType.error} onDismiss={() => setError('')}>
          {error}
        </MessageBar>
      )}
    </Stack>
  );
};

export default ChatPanel;
