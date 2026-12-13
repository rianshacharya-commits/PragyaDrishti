import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Send,
  Sparkles,
  ChevronDown,
  ChevronUp,
  MapPin,
  HelpCircle,
  Wrench,
  ExternalLink,
} from 'lucide-react';
import { OperationalAlert } from '../types';

interface AlertsSectionProps {
  alerts: OperationalAlert[];
  onResolveAlert: (id: string) => void;
  onOpenCopilotWithAlert?: (alert: OperationalAlert) => void;
}

export const AlertsSection: React.FC<AlertsSectionProps> = ({
  alerts,
  onResolveAlert,
  onOpenCopilotWithAlert,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(alerts[0]?.id || null);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  const handleAction = (alertId: string) => {
    setResolvingId(alertId);
    setTimeout(() => {
      onResolveAlert(alertId);
      setResolvingId(null);
    }, 600);
  };

  const getSeverityStyle = (severity: 'critical' | 'warning' | 'info') => {
    switch (severity) {
      case 'critical':
        return {
          badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
          border: 'border-rose-900/60 hover:border-rose-600/70',
          indicator: 'bg-rose-500',
        };
      case 'warning':
        return {
          badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          border: 'border-amber-900/60 hover:border-amber-600/70',
          indicator: 'bg-amber-500',
        };
      default:
        return {
          badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
          border: 'border-cyan-900/60 hover:border-cyan-600/70',
          indicator: 'bg-cyan-500',
        };
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm lg:text-base font-bold text-white flex items-center gap-2">
              <span>Active Operational Alerts</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-rose-950 text-rose-400 border border-rose-800 font-mono">
                {alerts.filter((a) => !a.actionTaken).length} Pending
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Automated anomaly detection with explainable recommendations & dispatch protocols
            </p>
          </div>
        </div>

        <div className="text-[11px] text-amber-300/80 bg-amber-950/40 border border-amber-800/40 px-2.5 py-1 rounded-md flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
          <span>Synthetic decision-support alerts</span>
        </div>
      </div>

      <div className="space-y-3">
        {alerts.map((alert) => {
          const isExpanded = expandedId === alert.id;
          const styles = getSeverityStyle(alert.severity);

          return (
            <div
              key={alert.id}
              className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                alert.actionTaken
                  ? 'bg-slate-950/40 border-slate-800 opacity-60'
                  : `bg-slate-900/90 ${styles.border}`
              }`}
            >
              {/* Alert Header row */}
              <div
                onClick={() => setExpandedId(isExpanded ? null : alert.id)}
                className="p-3.5 lg:p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-800/40 select-none"
              >
                <div className="flex items-start gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${styles.indicator}`} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-white text-xs lg:text-sm">
                        {alert.title}
                      </span>
                      <span
                        className={`text-[10px] uppercase font-bold px-1.5 py-0.2 rounded border ${styles.badge}`}
                      >
                        {alert.severity}
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-500" />
                        {alert.zone}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                      <span>
                        Telemetry: <strong className="text-slate-200">{alert.metricValue}</strong>
                      </span>
                      <span className="hidden sm:inline text-slate-500">•</span>
                      <span className="text-slate-500">{alert.baselineValue}</span>
                      <span className="hidden sm:inline text-slate-500">•</span>
                      <span className="flex items-center gap-1 text-[11px] text-slate-500">
                        <Clock className="w-3 h-3" />
                        {alert.timestamp}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {alert.actionTaken ? (
                    <span className="text-emerald-400 text-xs flex items-center gap-1 bg-emerald-950/50 px-2 py-1 rounded border border-emerald-800/60">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Dispatched
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-400 hidden sm:inline">
                      View Details
                    </span>
                  )}
                  <button className="text-slate-400 hover:text-white p-1">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Collapsible Explainability & Action Card */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-800/80 bg-slate-950/70 text-xs space-y-3">
                  {/* Root Cause Analysis */}
                  <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
                    <h4 className="font-semibold text-slate-200 text-xs mb-1 flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Explainable Root Cause Telemetry:</span>
                    </h4>
                    <p className="text-slate-300 leading-relaxed">{alert.explanation}</p>
                  </div>

                  {/* Recommendation */}
                  <div className="bg-emerald-950/20 border border-emerald-800/40 rounded-lg p-3">
                    <h4 className="font-semibold text-emerald-300 text-xs mb-1 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Recommended Facility Action:</span>
                    </h4>
                    <p className="text-slate-200 leading-relaxed">{alert.recommendation}</p>
                    <div className="mt-2 text-[11px] text-emerald-400 font-medium flex items-center gap-1">
                      <span>Impact: {alert.estimatedImpact}</span>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="text-[11px] text-slate-400">
                      Assigned Division:{' '}
                      <strong className="text-slate-300">{alert.assignedTeam}</strong>
                    </div>

                    <div className="flex items-center gap-2">
                      {onOpenCopilotWithAlert && (
                        <button
                          onClick={() => onOpenCopilotWithAlert(alert)}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 rounded-lg text-xs font-medium flex items-center gap-1.5 border border-slate-700 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Ask AI Copilot</span>
                        </button>
                      )}

                      {!alert.actionTaken && (
                        <button
                          onClick={() => handleAction(alert.id)}
                          disabled={resolvingId === alert.id}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-50"
                        >
                          {resolvingId === alert.id ? (
                            <span>Dispatching...</span>
                          ) : (
                            <>
                              <Send className="w-3.5 h-3.5" />
                              <span>Dispatch Work Order & Acknowledge</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
