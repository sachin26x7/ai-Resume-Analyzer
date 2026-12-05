import { useEffect, useState } from 'react';
import {
  Loader2,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import {
  clearResumeHistory,
  deleteResumeHistoryItem,
  fetchResumeHistory,
} from '../services/api';

export default function HistoryModal({ onClose, onSelectHistoryItem }) {
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const records = await fetchResumeHistory();
      setHistoryList(records);
    } catch (err) {
      console.error('Failed to load history:', err.message);
      setError('Could not connect to the server. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteItem = async (e, id) => {
    e.stopPropagation();
    setDeletingId(id);
    try {
      await deleteResumeHistoryItem(id);
      setHistoryList((prev) =>
        prev.filter((item) => (item._id?.toString() || item.analysisId) !== id)
      );
    } catch (err) {
      alert('Failed to delete record. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Are you sure you want to permanently delete all analysis history from the database?')) return;
    try {
      await clearResumeHistory();
      setHistoryList([]);
    } catch (err) {
      alert('Failed to clear history. Please try again.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-modal-title"
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-card border border-line rounded-xl shadow-[var(--shadow-modal)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-5 py-4 bg-surface border-b border-line shrink-0 gap-3">
          <div className="min-w-0">
            <span id="history-modal-title" className="font-semibold text-sm text-ink block truncate">
              Analysis History
            </span>
            <span className="text-[11px] text-ink-secondary block truncate">
              {historyList.length} saved {historyList.length === 1 ? 'evaluation' : 'evaluations'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={loadHistory}
              disabled={loading}
              className="px-3 py-1.5 rounded-lg bg-card hover:bg-elevated text-ink border border-line text-xs font-medium flex items-center gap-1.5 transition-colors disabled:opacity-50"
              title="Refresh history"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.85} aria-hidden="true" />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            {historyList.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="px-3 py-1.5 rounded-lg bg-tone-error-bg hover:bg-red-600 hover:text-white text-tone-error-text border border-tone-error-border font-medium text-xs flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                <span className="hidden sm:inline">Clear all</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close history modal"
              className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-elevated transition-colors"
            >
              <X className="w-5 h-5" strokeWidth={1.85} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3 bg-canvas">
          {loading && (
            <div className="py-16 text-center space-y-3">
              <Loader2 className="w-7 h-7 mx-auto text-accent-ink animate-spin" strokeWidth={2} aria-hidden="true" />
              <p className="text-xs font-medium text-ink-secondary m-0">Loading saved evaluations...</p>
            </div>
          )}

          {!loading && error && (
            <div className="py-14 text-center space-y-3">
              <p className="text-sm font-semibold text-ink m-0">Unable to load history</p>
              <p className="text-xs text-ink-secondary max-w-sm mx-auto m-0">{error}</p>
              <button
                type="button"
                onClick={loadHistory}
                className="mt-2 px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium transition-colors"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && historyList.length === 0 && (
            <div className="py-16 text-center space-y-2.5">
              <p className="text-sm font-semibold text-ink m-0">No saved analyses yet</p>
              <p className="text-xs text-ink-secondary max-w-sm mx-auto m-0">
                Run a resume analysis to store and revisit past evaluations here.
              </p>
            </div>
          )}

          {!loading && !error && historyList.length > 0 && (
            <div className="space-y-3">
              {historyList.map((item, idx) => {
                const rawScore = item.atsScore;
                const score = typeof rawScore === 'number' ? rawScore : rawScore?.percentage ?? 0;
                const scoreTier = typeof rawScore === 'object' && rawScore?.tier ? rawScore.tier : '';

                let scoreStyle = 'bg-accent-soft text-accent-ink border-accent-border';
                if (score < 50) {
                  scoreStyle = 'bg-tone-error-bg text-tone-error-text border-tone-error-border';
                } else if (score < 70) {
                  scoreStyle = 'bg-tone-warning-bg text-tone-warning-text border-tone-warning-border';
                }

                const dateStr = item.createdAt
                  ? new Date(item.createdAt).toLocaleString()
                  : item.timestamp
                    ? new Date(item.timestamp).toLocaleString()
                    : 'Recent';

                const itemId = item._id?.toString() || item.analysisId || `hist-${idx}`;
                const isDeleting = deletingId === itemId;

                return (
                  <div
                    key={itemId}
                    onClick={() => !isDeleting && onSelectHistoryItem(item)}
                    className={`p-4 rounded-xl bg-surface border border-line hover:border-line-hover hover:bg-card transition-colors cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isDeleting ? 'opacity-40 pointer-events-none' : ''
                    }`}
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-ink truncate group-hover:text-accent-ink transition-colors">
                          {item.candidate?.name || 'Candidate Evaluation'}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-card text-ink-secondary border border-line">
                          {item.targetJob?.title || 'Software Engineer'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-secondary">
                        <span>{dateStr}</span>

                        {Array.isArray(item.skillGap?.matchedSkills) && (
                          <span className="text-tone-success-text font-medium">
                            {item.skillGap.matchedSkills.length} matched
                          </span>
                        )}

                        {Array.isArray(item.skillGap?.missingSkills) && item.skillGap.missingSkills.length > 0 && (
                          <span className="text-tone-error-text font-medium">
                            {item.skillGap.missingSkills.length} gaps
                          </span>
                        )}

                        {item.geminiInsights?.recruiterHiringVerdict && (
                          <span className="text-accent-ink font-medium">
                            {item.geminiInsights.recruiterHiringVerdict}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className={`px-3 py-1.5 rounded-lg text-center border ${scoreStyle}`}>
                        <span className="text-sm font-semibold font-mono block leading-none tabular-nums">
                          {score}%
                        </span>
                        <span className="text-[9px] uppercase font-medium tracking-wider block mt-0.5">
                          {scoreTier || 'ATS'}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectHistoryItem(item);
                          onClose();
                        }}
                        className="px-3.5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white font-medium text-xs flex items-center gap-1.5 transition-colors"
                        title="Load this analysis onto the dashboard"
                      >
                        <span>Load</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handleDeleteItem(e, itemId)}
                        disabled={isDeleting}
                        aria-label="Delete evaluation"
                        className="p-2 rounded-lg text-ink-muted hover:text-tone-error-text hover:bg-tone-error-bg transition-colors disabled:opacity-50"
                        title="Delete from history"
                      >
                        {isDeleting ? (
                          <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} aria-hidden="true" />
                        ) : (
                          <Trash2 className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Bar */}
        <div className="p-4 bg-surface border-t border-line flex items-center justify-between shrink-0">
          <span className="text-[11px] text-ink-muted inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-teal inline-block" />
            <span>Synced with MongoDB</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-card hover:bg-elevated text-ink text-xs font-medium transition-colors border border-line"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
