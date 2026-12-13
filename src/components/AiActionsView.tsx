import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Droplets,
  Zap,
  Trash2,
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  Wrench,
  Bot,
  User,
  Clock,
  Flame,
  ShieldCheck,
  Info,
  Wind,
  Car,
  CircleParking,
  Cpu,
  ShieldAlert,
  Factory,
  CloudSun,
} from 'lucide-react';
import { useSensorData } from '../context/SensorDataContext';
import { ExplainableAiAction } from '../data/sensorSimulation';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  isError?: boolean;
}

const DOMAIN_ICONS = {
  water: Droplets,
  energy: Zap,
  waste: Trash2,
  air: Wind,
  traffic: Car,
  parking: CircleParking,
  equipment: Cpu,
  safety: ShieldAlert,
  emissions: Factory,
  climate: CloudSun,
};

export const AiActionsView: React.FC = () => {
  const { dayData, isLiveDemo, lastUpdatedTime } = useSensorData();

  // Conversational AI state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-1',
      sender: 'ai',
      text: `Good day, Facilities Team. I have ingested simulated sensor feeds for ${dayData.formattedLongDate} across ${dayData.campusName}. The campus sustainability index is ${dayData.summary.sustainabilityScore}/100. ${
        dayData.summary.waterLeakActive
          ? 'An Urgent anomaly is active: Hostel B water consumption is 42% above normal baseline (~18,000 L/week loss).'
          : 'All hydro systems are in nominal baseline.'
      } How can I assist you with automated resolutions?`,
      timestamp: 'Just now',
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Suggested prompt chips
  const promptChips = [
    'Explain the Hostel B water leak',
    'How do we reach 90 sustainability score?',
    'What is the Canteen bin fill risk?',
    'Explain campus traffic & gate wait times',
    'Check equipment & chiller health status',
    'Review active safety incidents & emissions',
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputValue.trim();
    if (!query || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputValue('');
    setIsTyping(true);
    setChatError(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.error || `Request failed with status ${response.status}`);
      }

      const data = await response.json();
      const reply = data.response || 'No response returned from model.';

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        sender: 'ai',
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      const errorMsg = err?.message || 'Failed to communicate with Hugging Face model.';
      setChatError(errorMsg);
      const errorMsgItem: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'ai',
        text: `⚠️ **Error:** ${errorMsg}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMsgItem]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-teal-200/90">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-pulse"></span>
            <span className="text-xs font-black text-teal-800 bg-teal-50 border border-teal-300 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Autonomous Decision Support &amp; Diagnostics
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Explainable AI Actions &amp; Recommendations
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-semibold leading-relaxed">
            Prescriptive resolutions generated for <strong className="text-slate-900 font-black underline decoration-teal-400 decoration-2">{dayData.formattedLongDate}</strong> at <span className="text-slate-900 font-extrabold">{dayData.campusName}</span>.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-black text-slate-800 bg-white border border-teal-200/90 px-4 py-2 rounded-xl shadow-sm">
          <Sparkles className="w-4 h-4 text-teal-600" />
          <span>{dayData.priorityActions.length} Explainable Actions Generated</span>
        </div>
      </div>

      {/* Safety & Demo Disclaimer Notice */}
      <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-xs text-slate-700 shadow-sm flex items-start gap-2.5">
        <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed text-[11px] sm:text-xs">
          <strong className="text-teal-800 font-bold">Prototype decision-support dashboard.</strong> All live values, alerts, forecasts, and recommendations are simulated for demonstration purposes and are not official measurements.
        </div>
      </div>

      {/* Explainable Priority AI Action Cards */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Prescriptive Anomaly Interventions</span>
          </h3>
          <span className="text-xs text-slate-600 font-bold">
            {isLiveDemo ? `Synchronized with live feed (${lastUpdatedTime})` : `Historical dataset`}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5">
          {dayData.priorityActions.map((action: ExplainableAiAction) => {
            const Icon = DOMAIN_ICONS[action.domain] || AlertTriangle;
            const isUrgent = action.priority === 'Urgent';
            const isWatch = action.priority === 'Watch';

            return (
              <div
                key={action.id}
                className={`rounded-[22px] p-6 sm:p-7 bg-white border shadow-lg backdrop-blur-md transition-all duration-300 ${
                  isUrgent
                    ? 'border-rose-400 shadow-rose-100'
                    : isWatch
                    ? 'border-amber-400 shadow-amber-100'
                    : 'border-teal-200/90 hover:border-teal-300 shadow-[0_8px_30px_rgb(0,0,0,0.06)]'
                }`}
              >
                {/* Header Row */}
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 shadow-sm ${
                        isUrgent
                          ? 'bg-rose-50 border-rose-300 text-rose-600'
                          : isWatch
                          ? 'bg-amber-50 border-amber-300 text-amber-600'
                          : 'bg-teal-50 border-teal-200 text-teal-600'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-[10px] uppercase font-black border px-2.5 py-0.5 rounded-full shadow-sm ${
                            isUrgent
                              ? 'bg-rose-50 text-rose-700 border-rose-300'
                              : isWatch
                              ? 'bg-amber-50 text-amber-700 border-amber-300'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-300'
                          }`}
                        >
                          Priority: {action.priority}
                        </span>
                        <h4 className="text-base font-black text-slate-900">{action.title}</h4>
                      </div>
                      <div className="text-xs text-slate-600 mt-1 flex items-center gap-2 font-medium">
                        <span>Zone: <strong className="text-slate-800 font-bold">{action.zone}</strong></span>
                        <span>•</span>
                        <span className="font-mono text-slate-500 font-bold">Timestamp: {action.timestamp}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Explainable 4-Section Body: What Happened, Why It Matters, Recommended Action, Estimated Impact */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                  {/* What Happened */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[11px] uppercase tracking-wider font-black text-teal-700 mb-1 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-teal-600" />
                      <span>What Happened</span>
                    </div>
                    <p className="text-xs text-slate-800 font-medium leading-relaxed">{action.whatHappened}</p>
                  </div>

                  {/* Why It Matters */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[11px] uppercase tracking-wider font-black text-amber-700 mb-1 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>Why It Matters</span>
                    </div>
                    <p className="text-xs text-slate-800 font-medium leading-relaxed">{action.whyItMatters}</p>
                  </div>

                  {/* Recommended Action */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[11px] uppercase tracking-wider font-black text-indigo-700 mb-1 flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Recommended Action</span>
                    </div>
                    <p className="text-xs text-slate-800 font-medium leading-relaxed">{action.recommendedAction}</p>
                  </div>

                  {/* Estimated Impact */}
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 shadow-sm">
                    <div className="text-[11px] uppercase tracking-wider font-black text-emerald-800 mb-1 flex items-center gap-1.5">
                      <TrendingDown className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Estimated Impact</span>
                    </div>
                    <p className="text-xs text-emerald-900 font-bold leading-relaxed">
                      {action.estimatedImpact}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Conversational Facility Copilot (Grounded in the day's data) */}
      <div className="rounded-[22px] p-6 sm:p-7 bg-white border border-teal-200/90 shadow-lg">
        <div className="flex items-center justify-between pb-4 border-b border-teal-100 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600 shadow-sm font-bold">
              <Bot className="w-5 h-5 text-teal-600" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                Campus Sustainability AI Copilot
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Grounded in {dayData.campusName} telemetry for {dayData.formattedDate}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono text-teal-800 bg-teal-50 border border-teal-300 px-2.5 py-1 rounded-full font-bold">
            Online • Context Seeded
          </span>
        </div>

        {/* Suggested Prompt Chips */}
        <div className="flex flex-wrap gap-2 mb-4">
          {promptChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(chip)}
              className="text-xs px-3.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-teal-300 text-slate-800 font-semibold transition-all cursor-pointer shadow-sm"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Chat History Box */}
        <div className="space-y-3 max-h-72 overflow-y-auto pr-2 mb-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
          {messages.map((msg) => {
            const isAi = msg.sender === 'ai';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 text-xs leading-relaxed ${
                  isAi ? 'text-slate-800' : 'text-white flex-row-reverse'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center ${
                    msg.isError
                      ? 'bg-rose-50 text-rose-600 border border-rose-300'
                      : isAi
                      ? 'bg-teal-50 text-teal-600 border border-teal-200'
                      : 'bg-teal-600 text-white'
                  }`}
                >
                  {msg.isError ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                  ) : isAi ? (
                    <Bot className="w-3.5 h-3.5" />
                  ) : (
                    <User className="w-3.5 h-3.5" />
                  )}
                </div>
                <div
                  className={`p-3 rounded-xl max-w-xl font-medium ${
                    msg.isError
                      ? 'bg-rose-50 border border-rose-200 text-rose-900 shadow-sm'
                      : isAi
                      ? 'bg-white border border-slate-200 text-slate-800 shadow-sm'
                      : 'bg-teal-600 text-right text-white shadow-sm'
                  }`}
                >
                  <p>{msg.text}</p>
                  <span className={`text-[10px] mt-1 block font-mono font-bold ${msg.isError ? 'text-rose-500' : isAi ? 'text-slate-400' : 'text-teal-100'}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}
          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-teal-600 italic font-bold">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping"></span>
              <span>Qwen model (Abhi991/abhi-qwen-1.7b) generating response...</span>
            </div>
          )}
          {chatError && (
            <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 p-2.5 rounded-lg border border-rose-200">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{chatError}</span>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={`Ask about telemetry, water leaks, or NAAC readiness on ${dayData.formattedDate}...`}
            className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 font-medium"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
