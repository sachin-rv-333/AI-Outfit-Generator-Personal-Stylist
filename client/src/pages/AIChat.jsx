import React, { useState, useEffect, useRef } from 'react';
import API from '../services/api';
import { 
  MessageSquare, 
  Send, 
  Trash2, 
  Sparkles, 
  Shirt,
  AlertCircle
} from 'lucide-react';

const AIChat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const chatEndRef = useRef(null);

  // Fetch chat history on mount
  const fetchChatHistory = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await API.get('/chat/history');
      if (res.data.success && res.data.data) {
        setMessages(res.data.data.messages);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve chat history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChatHistory();
  }, []);

  // Auto scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  // Send message handler
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMessage = input.trim();
    setInput('');
    setSending(true);
    setError('');

    // Optimistically update UI
    setMessages(prev => [
      ...prev,
      { role: 'user', content: userMessage, createdAt: new Date() }
    ]);

    try {
      const res = await API.post('/chat/message', { content: userMessage });
      if (res.data.success && res.data.data) {
        setMessages(res.data.data.messages);
      } else {
        setError('Stylist is currently busy. Please retry.');
      }
    } catch (err) {
      console.error(err);
      setError('Stylist offline. Please ensure Ollama is active or check connection.');
    } finally {
      setSending(false);
    }
  };

  // Clear Chat Handler
  const handleClearChat = async () => {
    if (!window.confirm('Delete all messages and clear this thread?')) {
      return;
    }

    try {
      setError('');
      const res = await API.delete('/chat/clear');
      if (res.data.success && res.data.data) {
        setMessages(res.data.data.messages);
      }
    } catch (err) {
      console.error(err);
      setError('Could not clear chat history');
    }
  };

  // Custom text formatter to render basic bold and list tags nicely in React
  const formatStylistResponse = (text) => {
    if (!text) return '';
    
    // Split text by newlines
    const lines = text.split('\n');
    
    return lines.map((line, idx) => {
      let content = line;
      
      // Handle bullet lists: line starts with "- " or "* "
      const isBullet = line.trim().startsWith('- ') || line.trim().startsWith('* ');
      if (isBullet) {
        content = line.trim().substring(2);
      }

      // Handle bold tags: replace **text** with standard strong elements
      const parts = content.split('**');
      const formattedLine = parts.map((part, i) => {
        // odd indices represent bold elements
        if (i % 2 === 1) {
          return <strong key={i} className="text-zinc-100 font-bold">{part}</strong>;
        }
        return part;
      });

      if (isBullet) {
        return (
          <li key={idx} className="list-disc ml-5 mt-1 text-xs text-zinc-300">
            {formattedLine}
          </li>
        );
      }

      if (line.trim() === '') {
        return <div key={idx} className="h-2"></div>;
      }

      return (
        <p key={idx} className="text-xs text-zinc-300 leading-relaxed mt-1">
          {formattedLine}
        </p>
      );
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] min-h-[500px]">
      
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b border-zinc-900 bg-zinc-950/20 px-4 py-2.5 rounded-t-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-sm text-zinc-100 flex items-center gap-1.5">
              Personal AI Stylist
              <span className="text-[9px] bg-purple-500/10 border border-purple-500/20 text-purple-400 font-extrabold uppercase px-1.5 py-0.5 rounded">Active</span>
            </h2>
            <p className="text-[10px] text-zinc-500 mt-0.5">Ask questions about outfits, trends, rules, or seasonal looks</p>
          </div>
        </div>

        <button
          onClick={handleClearChat}
          disabled={messages.length <= 1}
          className="glass-button-secondary text-xs py-2 px-3 flex items-center gap-1.5 text-zinc-400 hover:text-red-400 border-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Clear Conversation"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear Thread
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-3 rounded-lg bg-red-950/30 border border-red-900/50 text-red-200 text-xs m-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-950/10 border-x border-zinc-900">
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className={`flex gap-3 max-w-[75%] ${i % 2 === 0 ? 'ml-auto flex-row-reverse' : ''}`}>
                <div className="w-8 h-8 rounded-full bg-zinc-800 shrink-0 animate-pulse"></div>
                <div className="bg-zinc-900/50 h-16 rounded-2xl w-80 animate-pulse border border-zinc-850"></div>
              </div>
            ))}
          </div>
        ) : (
          messages.map((msg, index) => {
            const isUser = msg.role === 'user';
            return (
              <div 
                key={msg._id || index} 
                className={`flex gap-3.5 max-w-[80%] ${isUser ? 'ml-auto flex-row-reverse' : ''}`}
              >
                {/* Avatar Icon */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-white ${
                  isUser 
                    ? 'bg-gradient-to-tr from-indigo-600 to-indigo-500' 
                    : 'bg-gradient-to-tr from-purple-600 to-pink-600'
                }`}>
                  {isUser ? 'U' : <Shirt className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div className={`p-4 rounded-2xl border transition-all ${
                  isUser 
                    ? 'bg-indigo-600/10 border-indigo-500/20 text-zinc-200 rounded-tr-none' 
                    : 'bg-zinc-900/50 border-zinc-800/80 text-zinc-300 rounded-tl-none shadow-sm'
                }`}>
                  {isUser ? (
                    <p className="text-xs leading-relaxed">{msg.content}</p>
                  ) : (
                    <div className="space-y-1">
                      {formatStylistResponse(msg.content)}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* Styling reply bubble placeholder */}
        {sending && (
          <div className="flex gap-3.5 max-w-[80%]">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-pink-600 flex items-center justify-center text-white shrink-0">
              <Shirt className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800 rounded-tl-none flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Form Footer */}
      <form onSubmit={handleSendMessage} className="bg-zinc-950/20 p-4 border-t border-zinc-900 rounded-b-2xl">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. What accessories should I pair with a navy suit?"
            disabled={sending || loading}
            className="glass-input w-full pl-4 pr-12 py-3 text-xs"
            required
          />
          <button
            type="submit"
            disabled={!input.trim() || sending || loading}
            className="absolute right-2 p-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-500 hover:to-purple-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </div>
      </form>

    </div>
  );
};

export default AIChat;
