import { ArrowRight, Check } from 'lucide-react';

const PREVIEW_METRICS = [
  { label: 'Responsibility alignment', score: 90 },
  { label: 'Technical skills', score: 86 },
  { label: 'Semantic similarity', score: 84 },
  { label: 'Structure & clarity', score: 92 },
];

export default function HeroSection({ onScrollToUpload, onExploreFeatures }) {
  return (
    <section id="overview" className="hero-section">
      <div className="site-container hero-layout">
        <div className="hero-copy">
          <p className="hero-overline">Resume analysis for your next role</p>

          <h1>
            Know how your resume fits the <span>role you want.</span>
          </h1>

          <p>
            Compare your experience with a real job description.
            Get a clear ATS score and focused edits before you apply.
          </p>

          <div className="hero-actions">
            <button type="button" className="primary-action" onClick={onScrollToUpload}>
              <span>Analyze Resume</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </button>
            <button type="button" className="secondary-action" onClick={onExploreFeatures}>
              Explore Features
            </button>
          </div>

          <div className="hero-trust-row">
            <span>PDF, DOCX &amp; TXT up to 10 MB</span>
            <span aria-hidden="true">·</span>
            <span>5-factor transparent scoring</span>
            <span aria-hidden="true">·</span>
            <span>Exportable PDF audit report</span>
          </div>
        </div>

        {/* Realistic Product Dashboard Preview */}
        <aside
          className="bg-card rounded-xl border border-line shadow-[var(--shadow-card)] overflow-hidden"
          aria-label="Sample resume analysis dashboard preview"
        >
          {/* Preview Header */}
          <div className="px-5 py-3.5 bg-surface border-b border-line flex items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted block">
                Sample report
              </span>
              <span className="text-sm font-semibold text-ink">
                Full Stack Software Engineer
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-1 rounded-md bg-tone-success-bg text-tone-success-text border border-tone-success-border text-xs font-semibold font-mono tabular-nums">
                88% ATS Match
              </span>
            </div>
          </div>

          {/* Preview Body */}
          <div className="p-6 space-y-6">
            {/* Score Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PREVIEW_METRICS.map((metric) => (
                <div key={metric.label} className="p-3 rounded-lg bg-surface border border-line space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-ink-secondary font-medium truncate">{metric.label}</span>
                    <span className="font-mono font-semibold text-ink tabular-nums">{metric.score}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-elevated overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${metric.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Skill Alignment Snapshot */}
            <div className="pt-3 border-t border-line space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">Skill alignment</span>
                <span className="text-ink-muted">9 of 10 matched</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['React.js', 'Node.js', 'TypeScript', 'PostgreSQL', 'REST APIs'].map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-accent-soft text-accent-ink border border-accent-border text-[11px] font-mono font-medium"
                  >
                    <Check className="w-3 h-3" strokeWidth={2.2} aria-hidden="true" />
                    <span>{skill}</span>
                  </span>
                ))}
                <span className="px-2 py-0.5 rounded-md bg-tone-error-bg text-tone-error-text border border-tone-error-border text-[11px] font-mono">
                  Missing: Docker
                </span>
              </div>
            </div>

            {/* Bullet Improvement Snapshot */}
            <div className="p-3.5 rounded-lg bg-surface border border-line space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold uppercase tracking-wider text-accent-ink">
                  Suggested Bullet Improvement
                </span>
                <span className="text-ink-muted font-mono">+6 pts impact</span>
              </div>
              <p className="text-xs text-ink leading-relaxed m-0">
                “Architected Node.js and PostgreSQL APIs serving 120k daily requests, cutting p95 response latency by 38%.”
              </p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
