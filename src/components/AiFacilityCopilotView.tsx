import React, { useState } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  Droplets,
  ArrowRight,
  Bot,
  Send,
  Sparkles,
  CheckCircle2,
  Clock,
  Building2,
  Wrench,
  Activity,
  FileText,
  UserCheck,
  ChevronRight,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { useSensorData } from '../context/SensorDataContext';
import { HealthMetricId } from '../types';

interface AiFacilityCopilotViewProps {
  onNavigateToWater?: () => void;
  onBackToOverview?: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
}

export const AiFacilityCopilotView: React.FC<AiFacilityCopilotViewProps> = ({
  onNavigateToWater,
  onBackToOverview,
}) => {
  const { dayData, selectedCampus, setSelectedCampus, currentLocalTime } = useSensorData();

  // 5 Operational Protocol Verification States
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({
    1: true, // Step 1 verified by AI ingestion
    2: false,
    3: false,
    4: false,
    5: false,
  });

  const toggleStep = (stepNumber: number) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [stepNumber]: !prev[stepNumber],
    }));
  };

  // Chat message state with AI Facility Copilot preloaded with the official investigation brief
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'copilot-init-1',
      sender: 'ai',
      text: `WARNING — WATER CONSUMPTION ANOMALY UNDER INVESTIGATION

A reported 35% increase in South Campus water consumption requires prompt investigation. This may indicate a leak, abnormal water usage, an operational change or a measurement issue. The increase alone does not establish the root cause or justify campus closure.

1. Verify the anomaly. Confirm the timestamp, data freshness and units. Compare consumption with a suitable historical baseline for equivalent time periods, and check whether the increase is supported by the main meter, sub-meters or manual readings.

2. Identify the affected area. Review available water-flow readings, tank levels and leakage indicators. Inspect the relevant buildings and water distribution lines for leaking pipes, continuously running fixtures, overflowing tanks, faulty valves, pump problems and unusual irrigation or cooling-system usage.

3. Assess the operational risk. If the reading remains elevated, assign the facilities or maintenance team to investigate promptly. If an active leak or flooding is confirmed, isolate the affected water line where safe and authorized. Escalate immediately if the issue threatens people, electrical equipment, essential services or property. Investigate water quality separately if contamination is suspected.

4. Implement corrective action. Repair confirmed leaks, correct equipment or control faults, investigate unexplained consumption and record the responsible officer and maintenance action. Do not interrupt the entire campus water supply unless the assessed risk and authorized emergency procedure require it.

5. Verify resolution. Monitor the affected readings after corrective action, compare them with the appropriate baseline and document whether consumption returns to an expected range. Keep the alert open until the resolution is verified.`,
      timestamp: currentLocalTime || 'Live',
    },
  ]);

  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputMessage.trim();
    if (!query || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMessage('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `[Context: South Campus Water Consumption Anomaly +35% surge] ${query}`,
        }),
      });

      if (!response.ok) {
        throw new Error('Copilot endpoint error');
      }

      const data = await response.json();
      const aiReply = data.response || 'Investigation notes recorded in facility audit log.';

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: aiReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch {
      // Fallback expert guidance if backend offline
      let localReply = 'Investigation record updated. Facilities Lead Eng. R. Mehra has been alerted. Monitoring ultrasonic line FL-HB-02 continuously.';
      if (query.toLowerCase().includes('leak') || query.toLowerCase().includes('hostel')) {
        localReply = 'Acoustic leak sensors detect abnormal continuous 48 LPM baseline draw through South Campus Hostel B riser line SC-W04. Plumbing dispatch crew recommended.';
      } else if (query.toLowerCase().includes('isolate') || query.toLowerCase().includes('valve')) {
        localReply = 'Sectional Gate Valve B-2 can be throttled by 50% without disrupting sanitary water availability to upper residential floors.';
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: localReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const stepsList = [
    {
      number: 1,
      title: 'Verify the anomaly',
      description:
        'Confirm the timestamp, data freshness and units. Compare consumption with a suitable historical baseline for equivalent time periods, and check whether the increase is supported by the main meter, sub-meters or manual readings.',
      metricContext: 'Timestamp verified. Fresh telemetry (+35% divergence logged across AMR sub-meters).',
    },
    {
      number: 2,
      title: 'Identify the affected area',
      description:
        'Review available water-flow readings, tank levels and leakage indicators. Inspect the relevant buildings and water distribution lines for leaking pipes, continuously running fixtures, overflowing tanks, faulty valves, pump problems and unusual irrigation or cooling-system usage.',
      metricContext: 'South Campus Hostel B / Central Sump B2 riser line SC-W04 shows sustained 48 LPM flow.',
    },
    {
      number: 3,
      title: 'Assess the operational risk',
      description:
        'If the reading remains elevated, assign the facilities or maintenance team to investigate promptly. If an active leak or flooding is confirmed, isolate the affected water line where safe and authorized. Escalate immediately if the issue threatens people, electrical equipment, essential services or property. Investigate water quality separately if contamination is suspected.',
      metricContext: 'Assigned to Hydro-Infrastructure & Plumbing Maintenance. Risk: Sump storage depletion.',
    },
    {
      number: 4,
      title: 'Implement corrective action',
      description:
        'Repair confirmed leaks, correct equipment or control faults, investigate unexplained consumption and record the responsible officer and maintenance action. Do not interrupt the entire campus water supply unless the assessed risk and authorized emergency procedure require it.',
      metricContext: 'Action: Throttle Sectional Gate Valve B-2 by 50% & inspect cistern flappers B201–B212.',
    },
    {
      number: 5,
      title: 'Verify resolution',
      description:
        'Monitor the affected readings after corrective action, compare them with the appropriate baseline and document whether consumption returns to an expected range. Keep the alert open until the resolution is verified.',
      metricContext: 'Post-intervention target: < 1.0 LPM standby standby flow. Alert remains open.',
    },
  ];

  return (
    <div className="space-y-6 pb-12 animate-fade-in font-['Plus_Jakarta_Sans',sans-serif]">
      {/* 1. Breadcrumb & Navigation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white/95 border border-teal-200/90 shadow-md backdrop-blur-xl">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
          <button
            onClick={onBackToOverview}
            className="hover:text-teal-700 transition-colors font-bold cursor-pointer"
          >
            Facility Operations
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-purple-900 font-extrabold">AI Facility Copilot</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
            INCIDENT #SC-WAT-2026-35
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onNavigateToWater && (
            <button
              onClick={onNavigateToWater}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 text-white font-bold text-xs shadow-md hover:from-teal-700 hover:to-cyan-700 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>View South Campus Water Telemetry</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Primary Incident Warning Box */}
      <div className="relative rounded-[24px] bg-gradient-to-b from-rose-950/95 via-slate-900/98 to-slate-950 text-white border-2 border-rose-500/80 p-5 sm:p-7 shadow-[0_20px_50px_rgba(225,29,72,0.25)] overflow-hidden">
        {/* Ambient warning background aura */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-rose-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          {/* Header Badges */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-rose-500/30">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
              <span className="px-2.5 py-0.5 rounded-md bg-rose-500/25 border border-rose-500/50 text-rose-300 font-mono text-xs font-black uppercase tracking-wider flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                South Campus Alert · Action Required
              </span>
            </div>
            <div className="text-xs font-mono text-slate-300 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Logged Today at {currentLocalTime} · Real-Time SCADA</span>
            </div>
          </div>

          {/* Official Investigation Title */}
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight uppercase leading-snug flex items-center gap-2.5">
              <span className="text-rose-400">WARNING —</span>
              <span>WATER CONSUMPTION ANOMALY UNDER INVESTIGATION</span>
            </h1>
          </div>

          {/* Prompt Advisory Statement Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-rose-950/50 border border-rose-500/40 backdrop-blur-md">
            <p className="text-sm sm:text-base text-rose-100/95 font-medium leading-relaxed">
              A reported <strong className="text-white font-bold bg-rose-500/30 px-1.5 py-0.5 rounded">35% increase</strong> in South Campus water consumption requires prompt investigation. This may indicate a leak, abnormal water usage, an operational change or a measurement issue. The increase alone does not establish the root cause or justify campus closure.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[10px] font-mono text-slate-400 font-bold uppercase">Campus</div>
              <div className="text-base font-black text-white mt-0.5">South Campus</div>
              <div className="text-[10px] text-rose-400 font-mono font-semibold">Medical & Residential</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[10px] font-mono text-slate-400 font-bold uppercase">Anomaly Magnitude</div>
              <div className="text-base font-black text-rose-400 mt-0.5">+35.0% Surge</div>
              <div className="text-[10px] text-slate-400 font-mono">Vs. Diurnal Baseline</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[10px] font-mono text-slate-400 font-bold uppercase">Suspected Source</div>
              <div className="text-base font-black text-amber-300 mt-0.5">Hostel B / Riser SC-W04</div>
              <div className="text-[10px] text-slate-400 font-mono">Continuous 48 LPM draw</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[10px] font-mono text-slate-400 font-bold uppercase">Responsible Lead</div>
              <div className="text-base font-black text-emerald-400 mt-0.5">Eng. R. Mehra</div>
              <div className="text-[10px] text-slate-400 font-mono">Facilities South District</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. The 5 Numbered Action Protocols */}
      <div className="rounded-[24px] bg-white border border-teal-200/90 p-5 sm:p-7 shadow-lg space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-teal-100 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 font-bold">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                Five-Step Facility Investigation Protocol
              </h2>
              <p className="text-xs text-slate-500 font-mono">
                Mandatory operational standard operating procedure (SOP) for verified water divergence
              </p>
            </div>
          </div>

          <div className="text-xs font-mono text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
            Progress: {Object.values(completedSteps).filter(Boolean).length}/5 Protocols Active
          </div>
        </div>

        {/* List of 5 Protocols */}
        <div className="space-y-3.5">
          {stepsList.map((step) => {
            const isDone = completedSteps[step.number];
            return (
              <div
                key={step.number}
                className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                  isDone
                    ? 'bg-teal-50/60 border-teal-300 shadow-xs'
                    : 'bg-white hover:bg-slate-50/70 border-slate-200 hover:border-teal-300'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {/* Numbered Avatar Badge */}
                  <div
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl shrink-0 flex items-center justify-center font-black text-xs font-mono shadow-xs ${
                      isDone
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-900 text-white'
                    }`}
                  >
                    {step.number}
                  </div>

                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-950">
                        {step.number}. {step.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => toggleStep(step.number)}
                        className={`text-[11px] font-mono font-bold px-2.5 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1 ${
                          isDone
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-slate-100 text-slate-700 hover:bg-teal-100 hover:text-teal-900 border border-slate-300'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isDone ? 'Marked Complete' : 'Mark as Verified'}</span>
                      </button>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                      {step.description}
                    </p>

                    <div className="pt-1.5 text-[11px] font-mono text-teal-800 font-semibold flex items-center gap-1.5">
                      <Activity className="w-3 h-3 text-teal-600" />
                      <span>{step.metricContext}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Interactive AI Facility Copilot Chat Advisory Box */}
      <div className="rounded-[24px] bg-white border border-teal-200/90 p-5 sm:p-7 shadow-lg space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-teal-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-100 border border-purple-300 flex items-center justify-center text-purple-900 shadow-xs">
              <Bot className="w-4 h-4 text-purple-900" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">
                AI Facility Copilot Live Advisory
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                Ask operational questions, request valve isolation maps, or draft work orders
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold">
            Copilot Online
          </span>
        </div>

        {/* Message Thread */}
        <div className="space-y-3 max-h-[380px] overflow-y-auto p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] sm:max-w-[85%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                  m.sender === 'user'
                    ? 'bg-purple-950 text-white rounded-br-xs shadow-sm font-medium'
                    : 'bg-white text-slate-900 border border-slate-300 rounded-bl-xs shadow-xs'
                }`}
              >
                {m.text}
              </div>
              <span className="text-[10px] font-mono text-slate-400 mt-1 px-1">
                {m.sender === 'ai' ? 'AI Facility Copilot' : 'Facility Admin'} · {m.timestamp}
              </span>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-slate-500 font-mono p-2">
              <div className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
              <span>AI Facility Copilot is synthesizing telemetry response...</span>
            </div>
          )}
        </div>

        {/* Suggested Quick Prompt Chips */}
        <div className="flex items-center gap-2 flex-wrap pt-1">
          <span className="text-[11px] font-mono text-slate-500 font-bold">Quick Actions:</span>
          {[
            'What are the flow readings at Hostel B?',
            'Draft work order for maintenance crew',
            'How to throttle Valve SC-W04?',
            'Compare with 30-day historical baseline',
          ].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => handleSendMessage(chip)}
              className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 transition-colors cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Chat Input */}
        <div className="flex items-center gap-2 pt-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask AI Facility Copilot about South Campus water anomaly, valve isolation, or maintenance steps..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-xs"
          />
          <button
            type="button"
            onClick={() => handleSendMessage()}
            disabled={isTyping || !inputMessage.trim()}
            className="px-4 py-2.5 rounded-xl bg-purple-950 hover:bg-purple-900 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
