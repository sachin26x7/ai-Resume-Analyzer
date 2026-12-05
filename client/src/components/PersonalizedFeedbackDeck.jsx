import { useState } from 'react';
import {
  Check,
  Copy,
} from 'lucide-react';

export default function PersonalizedFeedbackDeck({ analysisResult }) {
  const [copiedId, setCopiedId] = useState(null);

  if (!analysisResult || !analysisResult.feedback) return null;

  const feedbackList = analysisResult.feedback;

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-line pb-4">
        <div>
          <span className="text-[11px] font-semibold tracking-wider uppercase text-accent-ink">
            Improvement plan
          </span>
          <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-ink mt-1">
            Personalized Feedback &amp; Optimization Roadmap
          </h3>
          <p className="text-xs sm:text-sm text-ink-secondary mt-1">
            Prioritized recommendations ranked by expected ATS score impact.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-lg bg-card border border-line text-xs font-medium text-ink-secondary shrink-0">
          <span>
            <strong className="text-ink font-semibold">{feedbackList.length}</strong> recommendations
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {feedbackList.map((item, index) => {
          const priority = (item.priority || 'LOW').toUpperCase();
          const priorityStyle =
            priority === 'HIGH'
              ? 'bg-tone-error-bg text-tone-error-text border-tone-error-border'
              : priority === 'MEDIUM'
                ? 'bg-tone-warning-bg text-tone-warning-text border-tone-warning-border'
                : 'bg-surface text-ink-secondary border-line';

          const cleanCategory = (item.rule || item.category || 'ATS Optimization')
            .replace(/^Rule\s*\d+\s*:\s*/i, '')
            .replace(/Rule\s*\d+/gi, '')
            .trim();

          return (
            <article
              key={item.id || index}
              className="bg-card p-5 sm:p-6 rounded-xl border border-line shadow-[var(--shadow-card)] hover:border-line-hover transition-colors flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="shrink-0 text-[11px] font-mono font-medium text-ink-muted tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-surface border border-line text-ink-secondary truncate">
                      {cleanCategory}
                    </span>
                  </div>
                  <span className={`shrink-0 text-[10px] font-semibold tracking-wide px-2.5 py-1 rounded-full border ${priorityStyle}`}>
                    {priority}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm sm:text-[15px] font-semibold text-ink leading-snug m-0">
                    {item.title}
                  </h4>
                  {item.description && (
                    <p className="text-xs sm:text-[13px] text-ink-secondary leading-relaxed mt-2 mb-0">
                      {item.description}
                    </p>
                  )}
                </div>

                {item.impact && (
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-accent-ink bg-accent-soft border border-accent-border px-2.5 py-1.5 rounded-md">
                    <span>Potential impact: {item.impact}</span>
                  </div>
                )}

                {item.actionItems && item.actionItems.length > 0 && (
                  <ul className="space-y-2 border-t border-line pt-3 m-0 pl-4 list-disc">
                    {item.actionItems.map((act, aIdx) => (
                      <li key={aIdx} className="text-xs text-ink-secondary leading-relaxed">
                        {act}
                      </li>
                    ))}
                  </ul>
                )}

                {item.chips && item.chips.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {item.chips.map((chip, cIdx) => (
                      <span
                        key={cIdx}
                        className="px-2 py-1 text-[11px] font-mono rounded-md bg-surface text-ink-secondary border border-line"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {item.category === 'Semantic Relevance' && (
                <div className="pt-4 border-t border-line">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-muted mb-2">
                    Example achievement statement
                  </p>
                  <div className="p-3 rounded-lg bg-surface border border-line flex items-center justify-between gap-3">
                    <span className="text-[11px] font-mono leading-relaxed text-ink-secondary">
                      "Engineered [System/Feature], reducing [Metric] by 35% through [Technology]."
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          'Engineered [System/Feature], reducing [Metric] by 35% through [Technology].',
                          `tmpl-${index}`
                        )
                      }
                      className="w-8 h-8 rounded-md border border-line bg-card text-accent-ink hover:bg-accent-soft grid place-items-center shrink-0 transition-colors"
                      title="Copy improvement template"
                      aria-label="Copy improvement template"
                    >
                      {copiedId === `tmpl-${index}` ? (
                        <Check className="w-4 h-4 text-tone-success-text" strokeWidth={2.2} aria-hidden="true" />
                      ) : (
                        <Copy className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
