import { FormEvent, useRef, useState } from 'react';
import { Bot, Leaf, Loader2, Send, Trash2, User } from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';
import { EcoBotMessage } from '../components/ecobot/EcoBotMessage';
import { askEcoBot, OFFLINE_MODE_BADGE } from '../services/geminiService';
import { ChatMessage } from '../types/ecosort';

const SUGGESTED_PROMPTS = [
  'Can I recycle pizza boxes?',
  'Where do I dispose of old batteries?',
  'How do I segregate kitchen waste?',
  'What should I do with expired medicines?',
];

export function EcoBotPage() {
  const { chatHistory, setChatHistory, geminiConfigured } = useEcoSort();
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const hasOfflineReply = chatHistory.some(
    (m) => m.role === 'model' && m.source === 'offline'
  );
  const showOfflineBadge = geminiConfigured === false || hasOfflineReply;

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...chatHistory, userMsg];
    setChatHistory(nextHistory);
    setInput('');
    setIsSending(true);

    try {
      const { reply, source } = await askEcoBot(
        nextHistory.map((m) => ({ role: m.role, text: m.text }))
      );

      const botMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'model',
        text: reply,
        source,
        timestamp: new Date().toISOString(),
      };
      setChatHistory((prev) => [...prev, botMsg]);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#173B2D]">
            EcoBot Assistant
          </h1>
          <p className="text-sm text-[#4C5E52] mt-1">
            Ask recycling, contamination, hazardous handling, and segregation questions powered by Gemini.
          </p>
        </div>
        {chatHistory.length > 0 && (
          <button
            type="button"
            onClick={() => setChatHistory([])}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#173B2D] bg-white border border-[#D4DDD0] rounded-full hover:border-[#173B2D] cursor-pointer shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Chat</span>
          </button>
        )}
      </div>

      {showOfflineBadge && (
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#F7F8F1] border border-[#A9C8A5] text-xs font-semibold text-[#174D38]">
          <Leaf className="w-3.5 h-3.5 text-[#27845A] shrink-0" />
          <span>{OFFLINE_MODE_BADGE}</span>
        </div>
      )}

      {/* Suggested Prompts */}
      <div className="bg-[#C4D6B0]/55 border border-[#1E2B22]/15 rounded-[24px] p-4 space-y-2.5">
        <p className="text-xs font-bold text-[#173B2D]">
          Suggested Questions
        </p>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              disabled={isSending}
              className="px-4 py-2 rounded-full bg-white border border-[#D4DDD0] hover:border-[#173B2D] text-xs font-bold text-[#173B2D] transition-colors cursor-pointer disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Transcript */}
      <div className="bg-white border border-[#D4DDD0] rounded-[26px] flex flex-col min-h-[440px] max-h-[64vh] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#F7F8F1]/65">
          {chatHistory.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#A9C8A5]/40 text-[#174D38] flex items-center justify-center">
                <Bot className="w-6 h-6" />
              </div>
              <div className="max-w-md space-y-1">
                <p className="font-heading text-base font-semibold text-[#174D38]">
                  Ask EcoBot anything about sorting &amp; safe disposal
                </p>
                <p className="text-xs text-[#556B5E] leading-relaxed">
                  EcoBot separates general material rules from local municipal availability and highlights special precautions for batteries, e-waste, and medical waste.
                </p>
              </div>
            </div>
          ) : (
            chatHistory.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${
                    isUser ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                      isUser
                        ? 'bg-[#174D38] text-white'
                        : 'bg-[#A9C8A5]/35 text-[#174D38] border border-[#A9C8A5]/50'
                    }`}
                  >
                    {isUser ? (
                      <User className="w-4 h-4" />
                    ) : (
                      <Bot className="w-4 h-4" />
                    )}
                  </div>
                  {isUser ? (
                    <div className="max-w-xl rounded-2xl px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap bg-[#174D38] text-white shadow-xs">
                      {msg.text}
                    </div>
                  ) : (
                    <div className="max-w-2xl rounded-2xl px-5 py-4 bg-white border border-[#A9C8A5]/45 text-[#1E3028] shadow-[0_2px_10px_rgba(23,77,56,0.04)] space-y-2.5">
                      <EcoBotMessage content={msg.text} />
                      {msg.source === 'offline' && (
                        <div className="pt-2 border-t border-[#E8EFE6] flex items-center gap-1.5 text-[11px] font-medium text-[#27845A]">
                          <Leaf className="w-3 h-3 shrink-0" />
                          <span>{OFFLINE_MODE_BADGE}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}

          {isSending && (
            <div className="flex items-center gap-2.5 text-xs text-[#556B5E]">
              <Loader2 className="w-4 h-4 animate-spin text-[#27845A]" />
              <span>EcoBot is checking material &amp; safety guidelines...</span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="p-3.5 border-t border-[#E2E7DD] bg-[#F4F3EB]/75 flex items-center gap-2.5 rounded-b-[26px]"
        >
          <label htmlFor="ecobot-input" className="sr-only">
            Ask a recycling question
          </label>
          <input
            id="ecobot-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about pizza boxes, batteries, resin codes, or kitchen compost..."
            className="flex-1 px-4 py-2.5 text-sm rounded-full border border-[#D4DDD0] bg-white focus:outline-none focus:border-[#173B2D]"
          />
          <button
            type="submit"
            disabled={!input.trim() || isSending}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#F5DC73] hover:bg-[#ECD056] disabled:opacity-50 text-[#1A261E] border border-[#1E2B22]/15 text-sm font-bold cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
