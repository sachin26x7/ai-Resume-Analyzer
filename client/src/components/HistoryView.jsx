import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Download,
  History,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  clearResumeHistory,
  deleteResumeHistoryItem,
  fetchResumeHistory,
} from '../services/api';
import { generateStructuredPdf } from '../services/pdfGenerator';

const getRecordId = (item) => item._id?.toString?.() || item.analysisId;
const getScore = (item) =>
  typeof item.atsScore === 'number' ? item.atsScore : item.atsScore?.percentage ?? 0;
const getFileName = (item) =>
  item.fileName || item.resumeFileName || item.originalFileName || item.filename || 'Not stored';

export default function HistoryView({
  onClose,
  onNavigate,
  onSelectHistoryItem,
  refreshKey = 0,
}) {
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [toast, setToast] = useState(null);

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      setHistoryList(await fetchResumeHistory());
      setSelectedIds(new Set());
    } catch (err) {
      console.error('Failed to load history:', err.message);
      setError('Could not load saved analyses. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [refreshKey]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const filteredHistory = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = historyList.filter((item) => {
      if (!query) return true;
      return [
        item.candidate?.name,
        item.targetJob?.title,
        getFileName(item),
        item.candidate?.email,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query));
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'highest-score') return getScore(b) - getScore(a);
      if (sortBy === 'lowest-score') return getScore(a) - getScore(b);
      const dateA = new Date(a.createdAt || a.timestamp || 0).getTime() || 0;
      const dateB = new Date(b.createdAt || b.timestamp || 0).getTime() || 0;
      return sortBy === 'oldest' ? dateA - dateB : dateB - dateA;
    });
  }, [historyList, searchQuery, sortBy]);

  const visibleIds = filteredHistory.map(getRecordId).filter(Boolean);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));

  const toggleSelection = (id) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleVisibleSelection = () => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (allVisibleSelected) visibleIds.forEach((id) => next.delete(id));
      else visibleIds.forEach((id) => next.add(id));
      return next;
    });
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm('Delete this analysis? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await deleteResumeHistoryItem(id);
      setHistoryList((current) => current.filter((item) => getRecordId(item) !== id));
      setSelectedIds((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
      setToast({ message: 'Analysis deleted.' });
    } catch (err) {
      console.error('Failed to delete analysis:', err.message);
      setToast({ message: 'Could not delete this analysis. Please try again.', error: true });
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteSelected = async () => {
    const ids = [...selectedIds];
    if (!ids.length || !window.confirm('Delete selected analyses? This cannot be undone.')) return;
    setDeletingId('bulk');
    try {
      await Promise.all(ids.map((id) => deleteResumeHistoryItem(id)));
      setHistoryList((current) => current.filter((item) => !selectedIds.has(getRecordId(item))));
      setSelectedIds(new Set());
      setToast({ message: `${ids.length} ${ids.length === 1 ? 'analysis' : 'analyses'} deleted.` });
    } catch (err) {
      console.error('Failed to delete selected analyses:', err.message);
      setToast({ message: 'Some records may not have been deleted. Refresh to verify.', error: true });
      await loadHistory();
    } finally {
      setDeletingId(null);
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Clear all history? This cannot be undone.')) return;
    setDeletingId('all');
    try {
      await clearResumeHistory();
      setHistoryList([]);
      setSelectedIds(new Set());
      setToast({ message: 'All analysis history cleared.' });
    } catch (err) {
      console.error('Failed to clear analysis history:', err.message);
      setToast({ message: 'Could not clear history. Please try again.', error: true });
    } finally {
      setDeletingId(null);
    }
  };

  const handleDownload = async (item) => {
    const baseName = (item.candidate?.name || item.targetJob?.title || 'ATSInsight')
      .trim()
      .replace(/[^a-z0-9-_]+/gi, '_');
    try {
      await generateStructuredPdf(item, `ATS_Analysis_${baseName}.pdf`);
      setToast({ message: 'PDF downloaded.' });
    } catch (err) {
      console.error('Failed to generate analysis PDF:', err.message);
      setToast({ message: 'Could not generate the PDF. Please try again.', error: true });
    }
  };

  const formatDate = (item) => {
    const value = item.createdAt || item.timestamp;
    if (!value) return 'Date unavailable';
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? 'Date unavailable'
      : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  };

  const scoreClass = (score) =>
    score >= 70
      ? 'history-score history-score-strong'
      : score >= 50
        ? 'history-score history-score-mid'
        : 'history-score history-score-low';

  const renderActions = (item, id) => (
    <div className="history-actions">
      <button
        type="button"
        className="button button-secondary button-small"
        onClick={() => onSelectHistoryItem(item)}
      >
        View report
      </button>
      <button
        type="button"
        className="icon-button"
        aria-label="Download PDF"
        title="Download PDF"
        onClick={() => handleDownload(item)}
      >
        <Download size={16} strokeWidth={1.7} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="icon-button"
        aria-label="Delete analysis"
        title="Delete analysis"
        disabled={deletingId === id || deletingId === 'bulk' || deletingId === 'all'}
        onClick={() => handleDeleteItem(id)}
      >
        {deletingId === id ? (
          <Loader2 className="animate-spin" size={16} aria-hidden="true" />
        ) : (
          <Trash2 size={16} strokeWidth={1.7} aria-hidden="true" />
        )}
      </button>
    </div>
  );

  return (
    <section id="history-view" className="view-panel-active history-page" aria-labelledby="history-page-title">
      <div className="site-container history-page-content">
        <div className="history-page-heading">
          <div className="section-heading">
            <span className="eyebrow">Saved activity</span>
            <h1 id="history-page-title">Analysis history</h1>
            <p>Review saved reports or reopen one in your results view.</p>
          </div>
          <button type="button" onClick={onClose} className="button button-secondary">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to app
          </button>
        </div>

        <section className="history-surface" aria-label="Saved resume analyses">
          <div className="history-toolbar">
            <label className="history-search">
              <Search size={16} aria-hidden="true" />
              <span className="sr-only">Search analyses</span>
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search role, candidate, or file"
              />
            </label>
            <label className="history-sort">
              <span>Sort by</span>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="highest-score">Highest score</option>
                <option value="lowest-score">Lowest score</option>
              </select>
            </label>
            <button type="button" className="button button-ghost" onClick={loadHistory} disabled={loading}>
              <RefreshCw className={loading ? 'animate-spin' : ''} size={16} aria-hidden="true" />
              Refresh
            </button>
            {historyList.length > 0 && (
              <button
                type="button"
                className="button button-ghost history-clear-all"
                disabled={Boolean(deletingId)}
                onClick={handleClearAll}
              >
                Clear all history
              </button>
            )}
          </div>

          {selectedIds.size > 0 && (
            <div className="history-bulk-bar">
              <span>{selectedIds.size} selected</span>
              <button
                type="button"
                className="button button-danger"
                disabled={Boolean(deletingId)}
                onClick={handleDeleteSelected}
              >
                <Trash2 size={15} aria-hidden="true" />
                Delete selected
              </button>
            </div>
          )}

          {loading && (
            <div className="history-state" role="status" aria-live="polite">
              <Loader2 className="animate-spin" size={22} aria-hidden="true" />
              <span>Loading saved analyses...</span>
            </div>
          )}

          {!loading && error && (
            <div className="history-state history-state-error" role="alert">
              <p>{error}</p>
              <button type="button" className="button button-secondary" onClick={loadHistory}>
                Try again
              </button>
            </div>
          )}

          {!loading && !error && historyList.length === 0 && (
            <div className="history-state history-empty">
              <History size={28} strokeWidth={1.5} aria-hidden="true" />
              <h2>No analyses saved yet</h2>
              <p>Complete an analysis to find its report here.</p>
              <button type="button" className="button button-primary" onClick={() => onNavigate('upload-panel')}>
                Analyze Resume
              </button>
            </div>
          )}

          {!loading && !error && historyList.length > 0 && filteredHistory.length === 0 && (
            <div className="history-state">
              <p>No saved analyses match that search.</p>
            </div>
          )}

          {!loading && !error && filteredHistory.length > 0 && (
            <>
              <div className="history-table-wrap">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>
                        <input
                          type="checkbox"
                          aria-label="Select all visible analyses"
                          checked={allVisibleSelected}
                          onChange={toggleVisibleSelection}
                        />
                      </th>
                      <th>Target role</th>
                      <th>Resume file</th>
                      <th>ATS score</th>
                      <th>Date and time</th>
                      <th><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredHistory.map((item, index) => {
                      const id = getRecordId(item) || `history-${index}`;
                      const score = getScore(item);
                      const isBusy = deletingId === id || deletingId === 'bulk' || deletingId === 'all';
                      return (
                        <tr key={id}>
                          <td>
                            <input
                              type="checkbox"
                              aria-label={`Select ${item.targetJob?.title || 'analysis'}`}
                              checked={selectedIds.has(id)}
                              onChange={() => toggleSelection(id)}
                            />
                          </td>
                          <td>
                            <strong>{item.targetJob?.title || 'Software Engineer'}</strong>
                            <span className="history-subtext">{item.candidate?.name || 'Candidate'}</span>
                          </td>
                          <td>{getFileName(item)}</td>
                          <td><span className={scoreClass(score)}>{score}%</span></td>
                          <td>{formatDate(item)}</td>
                          <td>{isBusy ? <span className="history-busy">Working...</span> : renderActions(item, id)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="history-mobile-list">
                {filteredHistory.map((item, index) => {
                  const id = getRecordId(item) || `history-${index}`;
                  const score = getScore(item);
                  return (
                    <article className="history-mobile-card" key={id}>
                      <div className="history-mobile-top">
                        <input
                          type="checkbox"
                          aria-label={`Select ${item.targetJob?.title || 'analysis'}`}
                          checked={selectedIds.has(id)}
                          onChange={() => toggleSelection(id)}
                        />
                        <div className="history-mobile-title">
                          <strong>{item.targetJob?.title || 'Software Engineer'}</strong>
                          <span>{item.candidate?.name || 'Candidate'}</span>
                        </div>
                        <span className={scoreClass(score)}>{score}%</span>
                      </div>
                      <dl>
                        <div><dt>Resume</dt><dd>{getFileName(item)}</dd></div>
                        <div><dt>Analyzed</dt><dd>{formatDate(item)}</dd></div>
                      </dl>
                      {renderActions(item, id)}
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </div>

      {toast && (
        <div className={`history-toast${toast.error ? ' is-error' : ''}`} role="status" aria-live="polite">
          {toast.message}
        </div>
      )}
    </section>
  );
}
