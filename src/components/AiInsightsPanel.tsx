import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Bot,
  User,
  RotateCw,
  Clock,
  ArrowRight,
  ShieldCheck,
  FileText,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import { AiInsightItem, OperationalAlert } from '../types';
import { INITIAL_AI_INSIGHTS } from '../data/mockData';

interface AiInsightsPanelProps {
  initialAlertToQuery?: OperationalAlert | null;
}

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  isError?: boolean;
}

export const AiInsightsPanel: React.FC<AiInsightsPanelProps> = ({ initialAlertToQuery }) => {
  const [insights] = useState<AiInsightItem[]>(INITIAL_AI_INSIGHTS);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-1',
      sender: 'ai',
      text: `Greetings, Facility Administrator. Connected to custom Qwen model (**Abhi991/abhi-qwen-1.7b** via Hugging Face).\n\nHow may I assist you today with campus facilities, maintenance protocols, or operational inquiries?`,
      timestamp: '12:00 PM',
    },
  ]);
  const [inputQuery, setInputQuery] = useState(
    initialAlertToQuery ? `Draft an immediate work order and root-cause analysis for: ${initialAlertToQuery.title}` : ''
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const errorMsg = errorData?.error || `Request failed with status ${response.status}`;
        throw new Error(errorMsg);
      }

      const data = await response.json();
      const aiReply = data.response || 'No response returned from model.';

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: aiReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err: any) {
      const errorMsg = err?.message || 'Failed to communicate with the Hugging Face model.';
      setError(errorMsg);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'ai',
          text: `⚠️ **Error:** ${errorMsg}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-teal-200/90 rounded-xl p-5 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base lg:text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>PragyaDrishti AI Copilot &amp; Insights Engine</span>
                <span className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded font-mono border border-teal-200 font-bold">
                  Active Advisory
                </span>
              </h2>
              <p className="text-xs text-slate-600">
                Autonomous diagnostic reasoning, predictive maintenance work orders, and sustainability optimization
              </p>
            </div>
          </div>

          <div className="text-[11px] text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            Engine: <strong className="text-teal-700">Autonomous Facility Core</strong> (Continuous Telemetry Stream)
          </div>
        </div>
      </div>

      {/* 2 Column Layout: Pre-computed Insights on Left, Interactive Chat on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Pre-computed Actionable Insights (5 cols) */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
            <span className="font-semibold text-slate-900 uppercase tracking-wider text-[11px]">
              Active Diagnostic Feed
            </span>
            <span>4 Real-time Insights</span>
          </div>

          {insights.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl border border-teal-200/90 bg-white hover:border-teal-300 transition-all text-xs flex flex-col justify-between shadow-md"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-semibold text-slate-900 text-xs">{item.title}</span>
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase border ${
                      item.urgency === 'high'
                        ? 'bg-rose-50 text-rose-700 border-rose-300'
                        : 'bg-amber-50 text-amber-700 border-amber-300'
                    }`}
                  >
                    {item.urgency} Urgency
                  </span>
                </div>

                {item.zone && (
                  <div className="text-[11px] text-teal-700 font-mono mb-2">
                    Zone: {item.zone}
                  </div>
                )}

                <p className="text-slate-600 text-xs leading-relaxed mb-3">
                  {item.content}
                </p>

                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 mb-3 space-y-1">
                  <div className="text-[11px] text-teal-700 font-semibold flex items-center gap-1">
                    <Lightbulb className="w-3.5 h-3.5 text-teal-600" />
                    <span>Actionable Step:</span>
                  </div>
                  <div className="text-slate-800 text-[11px] font-medium">{item.actionableStep}</div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span className="text-emerald-700 font-mono font-bold">{item.projectedSaving}</span>
                <button
                  onClick={() =>
                    handleSend(
                      `Generate a detailed facility engineering procedure for: "${item.title}" in ${item.zone}`
                    )
                  }
                  className="text-slate-600 hover:text-teal-700 flex items-center gap-1 cursor-pointer font-medium"
                >
                  <span>Ask Copilot</span>
                  <ArrowRight className="w-3 h-3 text-teal-600" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Interactive AI Copilot Chat (7 cols) */}
        <div className="lg:col-span-7 flex flex-col bg-white border border-teal-200/90 rounded-xl overflow-hidden h-[620px] shadow-lg">
          <div className="p-4 border-b border-teal-100 bg-teal-50/50 flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-900">
              <Bot className="w-4 h-4 text-teal-600" />
              <span>Campus Facilities Advisory Session</span>
            </div>
            <span className="text-[11px] text-slate-500 font-mono">
              Decision-Support Engine
            </span>
          </div>

          {/* Quick Prompts Bar */}
          <div className="p-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1.5 text-xs overflow-x-auto">
            {[
              'Draft work order for Hostel B leak',
              'Canteen overflow mitigation plan',
              'Shutdown script for CS labs 102 & 104',
              'Main Gate misting & traffic protocol',
              '3-point briefing for College Principal',
            ].map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(prompt)}
                disabled={loading}
                className="px-2.5 py-1 rounded-lg bg-white hover:bg-teal-50 text-[11px] text-slate-700 hover:text-teal-900 border border-slate-200 transition-colors cursor-pointer shrink-0 disabled:opacity-50 shadow-sm"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs bg-slate-50/50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.sender === 'ai' && (
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border ${
                      msg.isError
                        ? 'bg-rose-50 text-rose-600 border-rose-300'
                        : 'bg-teal-50 text-teal-600 border border-teal-200'
                    }`}
                  >
                    {msg.isError ? (
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                    ) : (
                      <Bot className="w-4 h-4" />
                    )}
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-xl p-3.5 leading-relaxed whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'bg-teal-600 text-white font-medium shadow-sm'
                      : msg.isError
                      ? 'bg-rose-50 border border-rose-300 text-rose-900 shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-800 shadow-sm'
                  }`}
                >
                  {msg.text}
                  <div
                    className={`mt-1 text-[10px] text-right ${
                      msg.sender === 'user'
                        ? 'text-teal-100'
                        : msg.isError
                        ? 'text-rose-500'
                        : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-7 h-7 rounded-lg bg-slate-200 text-slate-700 border border-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-3 text-xs text-teal-700 bg-teal-50 p-3 rounded-lg border border-teal-200 w-fit">
                <RotateCw className="w-4 h-4 animate-spin text-teal-600" />
                <span>Qwen model (Abhi991/abhi-qwen-1.7b) generating response...</span>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2.5 text-xs text-rose-700 bg-rose-50 p-3 rounded-lg border border-rose-200">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="font-semibold">Model Error: </span>
                  <span>{error}</span>
                </div>
              </div>
            )}
          </div>

          {/* Input Box */}
          <div className="p-3 border-t border-slate-200 bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                placeholder="Ask Qwen Model (e.g., 'Draft work order for Hostel B plumbing supervisor')..."
                className="flex-1 bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-3.5 py-2 text-xs focus:outline-none focus:border-teal-500 placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={loading || !inputQuery.trim()}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Ask Copilot</span>
              </button>
            </form>
            <div className="mt-1.5 text-[10px] text-slate-500 text-center">
              Connected to Hugging Face model: <strong className="font-mono text-teal-700">Abhi991/abhi-qwen-1.7b</strong> via <code className="bg-slate-100 px-1 py-0.5 rounded">POST /api/chat</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
