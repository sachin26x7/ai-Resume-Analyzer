import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Loader2,
  Plus,
} from 'lucide-react';

const DIFFICULTY_STYLES = {
  Beginner: {
    pill: 'bg-tone-success-bg text-tone-success-text border-tone-success-border',
    bar: 'bg-emerald-500',
    width: 'w-1/3',
  },
  Intermediate: {
    pill: 'bg-tone-warning-bg text-tone-warning-text border-tone-warning-border',
    bar: 'bg-amber-500',
    width: 'w-2/3',
  },
  Advanced: {
    pill: 'bg-tone-error-bg text-tone-error-text border-tone-error-border',
    bar: 'bg-red-500',
    width: 'w-full',
  },
};

function ProjectCard({ project, index, onAddProject }) {
  const [expanded, setExpanded] = useState(false);
  const [copiedKeywords, setCopiedKeywords] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const diff = DIFFICULTY_STYLES[project.difficulty] || DIFFICULTY_STYLES.Intermediate;

  const handleCopyKeywords = () => {
    const keywords = (project.githubKeywords || []).join(', ');
    navigator.clipboard.writeText(keywords);
    setCopiedKeywords(true);
    setTimeout(() => setCopiedKeywords(false), 2000);
  };

  const handleAddProject = async () => {
    if (!onAddProject || isAdding || isAdded) return;
    setIsAdding(true);
    try {
      await onAddProject(project);
      setIsAdded(true);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div
      className={`rounded-xl border transition-colors overflow-hidden ${
        expanded
          ? 'border-accent-border bg-card'
          : 'border-line bg-surface hover:border-line-hover'
      }`}
    >
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        aria-expanded={expanded}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-4 group"
      >
        <div className="shrink-0 pt-1 text-[11px] font-mono font-medium text-ink-muted tabular-nums">
          {String(index + 1).padStart(2, '0')}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-start justify-between gap-3">
            <h4 className="font-semibold text-sm text-ink leading-snug group-hover:text-accent-ink transition-colors m-0">
              {project.title}
            </h4>
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-accent-ink shrink-0 mt-0.5" strokeWidth={1.85} aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-ink-muted shrink-0 mt-0.5" strokeWidth={1.85} aria-hidden="true" />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-medium border ${diff.pill}`}>
              {project.difficulty}
            </span>

            <span className="text-[11px] text-ink-secondary bg-card border border-line rounded-md px-2.5 py-0.5">
              <span>{project.estimatedTime}</span>
            </span>

            {(project.techStack || []).slice(0, 3).map((tech, i) => (
              <span
                key={i}
                className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-card text-ink-secondary border border-line"
              >
                {tech}
              </span>
            ))}
            {(project.techStack || []).length > 3 && (
              <span className="text-[11px] text-ink-muted">
                +{project.techStack.length - 3} more
              </span>
            )}
          </div>
        </div>
      </button>

      {expanded && (
        <div className="px-4 sm:px-5 pb-5 space-y-4 animate-fadeIn border-t border-line pt-4">
          <p className="text-xs sm:text-[13px] text-ink-secondary leading-relaxed m-0">
            {project.description}
          </p>

          <div className="p-3.5 rounded-lg bg-accent-soft border border-accent-border">
            <p className="text-xs text-ink leading-relaxed m-0">
              <strong className="font-semibold text-accent-ink">Why it matters:</strong> {project.whyItMatters}
            </p>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] uppercase font-semibold tracking-wider text-ink-muted">
              Full tech stack
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(project.techStack || []).map((tech, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-surface text-ink border border-line"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="uppercase font-semibold tracking-wider text-ink-muted">Complexity</span>
              <span className="font-medium text-ink">{project.difficulty}</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-surface border border-line overflow-hidden">
              <div className={`h-full rounded-full ${diff.bar} ${diff.width} transition-all duration-500`} />
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddProject}
            disabled={isAdding || isAdded}
            className="w-full rounded-lg px-4 py-2.5 text-xs font-medium bg-accent hover:bg-accent-hover text-white disabled:opacity-60 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2"
          >
            {isAdding ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} aria-hidden="true" />
                <span>Recalculating ATS score...</span>
              </>
            ) : isAdded ? (
              <>
                <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                <span>Added to resume &amp; ATS recalculated</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                <span>Add project to resume &amp; recalculate ATS</span>
              </>
            )}
          </button>

          {project.githubKeywords?.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-surface border border-line">
              <div className="flex flex-wrap gap-1.5 min-w-0">
                {project.githubKeywords.map((kw, i) => (
                  <span key={i} className="text-[11px] font-mono text-ink-secondary">
                    #{kw}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={handleCopyKeywords}
                className="px-2.5 py-1.5 rounded-md text-[11px] font-medium bg-card border border-line text-ink hover:border-line-hover flex items-center gap-1.5 transition-colors shrink-0"
                title="Copy GitHub topics"
              >
                {copiedKeywords ? (
                  <>
                    <Check className="w-3 h-3 text-tone-success-text" strokeWidth={2.2} aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" strokeWidth={1.85} aria-hidden="true" />
                    <span>Copy topics</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ProjectRecommendationsCard({ geminiInsights, targetJobTitle, onAddProject }) {
  const projects = geminiInsights?.projectRecommendations;

  if (!projects || projects.length === 0) return null;

  const isGeminiVerified =
    geminiInsights?.source &&
    geminiInsights.source.toLowerCase().includes('gemini') &&
    !geminiInsights.source.toLowerCase().includes('synthesized');

  return (
    <div className="bg-card p-6 sm:p-7 rounded-xl border border-line shadow-[var(--shadow-card)] space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-5">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-ink">
            Recommended Portfolio Projects
          </h3>
          <p className="text-xs text-ink-secondary">
            Targeted build ideas to close skill gaps for{' '}
            <strong className="font-medium text-ink">{targetJobTitle}</strong>.
          </p>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium border ${
              isGeminiVerified
                ? 'bg-accent-soft text-accent-ink border-accent-border'
                : 'bg-surface text-ink-secondary border-line'
            }`}
          >
            {isGeminiVerified ? 'AI Curated' : 'NLP Synthesized'}
          </span>
          <span className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-surface text-ink border border-line">
            {projects.length} {projects.length === 1 ? 'Project' : 'Projects'}
          </span>
        </div>
      </div>

      {/* Guidance strip */}
      <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-surface border border-line text-xs text-ink-secondary leading-relaxed">
        <p className="m-0">
          Expand any project to view its stack and business rationale. You can simulate adding it to your resume to preview the updated ATS score.
        </p>
      </div>

      {/* Project Cards */}
      <div className="space-y-3">
        {projects.map((project, i) => (
          <ProjectCard key={i} project={project} index={i} onAddProject={onAddProject} />
        ))}
      </div>

      <div className="pt-1 text-xs text-ink-muted">
        <span>Include a clear README, architecture notes, and live deployment link when publishing to GitHub.</span>
      </div>
    </div>
  );
}
