import { useEffect, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Star,
  X,
} from 'lucide-react';
import { generateLiveJobs } from '../services/liveJobsService';

const LOCATION_OPTIONS = [
  'All Locations',
  'Remote / Pan-India',
  'Bengaluru',
  'Gurgaon',
  'Hyderabad',
  'Pune',
  'Mumbai',
  'Noida',
  'Chennai',
  'Kolkata',
  'Ahmedabad',
];

const DOMAIN_FILTERS = [
  { id: 'all', label: 'All Domains' },
  { id: 'fullstack', label: 'Full Stack & Web' },
  { id: 'frontend', label: 'Frontend / Mobile' },
  { id: 'backend', label: 'Backend & Cloud' },
  { id: 'ai-ml', label: 'AI & Data Science' },
  { id: 'devops', label: 'DevOps & Platform' },
];

const TYPE_FILTERS = [
  { id: 'all', label: 'All Types' },
  { id: 'fulltime', label: 'Full-Time' },
  { id: 'internship', label: 'Internship' },
];

function getCompanyInitials(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'CO';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export default function CareerRecommendationsDeck({ analysisResult, liveJobs, targetJobTitle }) {
  const [selectedLocation, setSelectedLocation] = useState('All Locations');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedDomain, setSelectedDomain] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedJobIds, setSavedJobIds] = useState(new Set());
  const [selectedJobModal, setSelectedJobModal] = useState(null);

  useEffect(() => {
    if (!selectedJobModal) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedJobModal(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedJobModal]);

  const effectiveTargetTitle = targetJobTitle || analysisResult?.targetJob?.title || 'Full Stack Software Engineer';
  const effectiveSkills = analysisResult?.extractedSkills || [];

  const baseJobs =
    liveJobs && liveJobs.length > 0
      ? liveJobs
      : generateLiveJobs({
          targetJobTitle: effectiveTargetTitle,
          extractedSkills: effectiveSkills,
          careerRecommendations: analysisResult?.careerRecommendations,
          selectedLocation: 'All Locations',
          selectedType: 'all',
        });

  const toggleSaveJob = (jobId) => {
    setSavedJobIds((prev) => {
      const next = new Set(prev);
      if (next.has(jobId)) next.delete(jobId);
      else next.add(jobId);
      return next;
    });
  };

  const filteredJobs = (baseJobs || []).filter((job) => {
    if (selectedLocation !== 'All Locations') {
      const locMatch =
        (job.location || '').toLowerCase().includes(selectedLocation.toLowerCase()) ||
        (job.officeHub || '').toLowerCase().includes(selectedLocation.toLowerCase()) ||
        (selectedLocation.includes('Remote') && job.location?.toLowerCase().includes('remote'));
      if (!locMatch) return false;
    }

    if (selectedType === 'internship' && job.type !== 'Internship') return false;
    if (selectedType === 'fulltime' && job.type !== 'Full-time' && job.type !== 'Full-Time') return false;

    if (selectedDomain !== 'all') {
      const titleLower = (job.title || '').toLowerCase();
      const skillsLower = (job.requiredSkills || []).map((s) => s.toLowerCase()).join(' ');
      if (selectedDomain === 'fullstack' && !titleLower.includes('full stack') && !titleLower.includes('mern') && !skillsLower.includes('react')) return false;
      if (selectedDomain === 'frontend' && !titleLower.includes('front') && !titleLower.includes('ui') && !titleLower.includes('react')) return false;
      if (selectedDomain === 'backend' && !titleLower.includes('back') && !titleLower.includes('node') && !titleLower.includes('api') && !titleLower.includes('java')) return false;
      if (selectedDomain === 'ai-ml' && !titleLower.includes('data') && !titleLower.includes('ai') && !titleLower.includes('machine') && !titleLower.includes('python')) return false;
      if (selectedDomain === 'devops' && !titleLower.includes('devops') && !titleLower.includes('cloud') && !skillsLower.includes('aws') && !skillsLower.includes('docker')) return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        (job.title || '').toLowerCase().includes(q) ||
        (job.company || '').toLowerCase().includes(q) ||
        (job.location || '').toLowerCase().includes(q) ||
        (job.officeHub || '').toLowerCase().includes(q) ||
        (job.requiredSkills || []).some((s) => s.toLowerCase().includes(q));
      if (!matchSearch) return false;
    }

    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 border-b border-line pb-4">
        <div>
          <span className="text-[11px] font-semibold tracking-wider uppercase text-accent-ink">
            Career opportunities
          </span>
          <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-ink mt-1">
            Recommended Openings
          </h3>
          <p className="text-xs sm:text-sm text-ink-secondary mt-1">
            Roles matched against your verified skills and target career path.
          </p>
        </div>
        <span className="text-xs text-ink-muted font-medium">
          {filteredJobs.length} {filteredJobs.length === 1 ? 'opening' : 'openings'}
        </span>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-card p-4 sm:p-5 rounded-xl space-y-4 border border-line shadow-[var(--shadow-card)]">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by role, company, city, or skill..."
              className="w-full rounded-lg px-3 py-2 text-xs bg-field text-ink border border-line"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2 flex-1 sm:flex-initial">
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                aria-label="Filter by location"
                className="w-full sm:w-auto rounded-lg px-3 py-2 text-xs font-medium bg-field text-ink border border-line"
              >
                {LOCATION_OPTIONS.map((loc, idx) => (
                  <option key={idx} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="inline-flex p-1 rounded-lg bg-surface border border-line text-xs">
              {TYPE_FILTERS.map((tf) => (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => setSelectedType(tf.id)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    selectedType === tf.id
                      ? 'bg-card text-ink border border-line shadow-sm'
                      : 'text-ink-secondary hover:text-ink border border-transparent'
                  }`}
                >
                  {tf.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Domain Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-line">
          <span className="text-[11px] font-medium text-ink-muted mr-1">
            Domain:
          </span>
          {DOMAIN_FILTERS.map((df) => (
            <button
              key={df.id}
              type="button"
              onClick={() => setSelectedDomain(df.id)}
              className={`px-3 py-1 rounded-md text-xs transition-colors font-medium border ${
                selectedDomain === df.id
                  ? 'bg-accent-soft text-accent-ink border-accent-border'
                  : 'bg-surface text-ink-secondary hover:text-ink border-line'
              }`}
            >
              {df.label}
            </button>
          ))}
        </div>
      </div>

      {/* Jobs Grid */}
      {filteredJobs.length === 0 ? (
        <div className="p-12 text-center bg-card rounded-xl space-y-2 border border-line">
          <p className="text-sm font-semibold text-ink m-0">
            No matching openings found in {selectedLocation}
          </p>
          <p className="text-xs text-ink-secondary m-0">
            Try switching to "All Locations" or clearing your active search and domain filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredJobs.map((job) => {
            const isSaved = savedJobIds.has(job.id);
            const isInternship = job.type === 'Internship';
            const cleanBadge = (job.badge || '').replace(/[^\x20-\x7E]/g, '').trim();

            return (
              <div
                key={job.id}
                className="bg-card p-5 rounded-xl space-y-4 flex flex-col justify-between border border-line hover:border-line-hover transition-colors shadow-[var(--shadow-card)] group"
              >
                {/* Top Badge & Bookmark */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {cleanBadge && (
                      <span className="px-2 py-1 rounded-md text-[10px] font-medium bg-accent-soft text-accent-ink border border-accent-border inline-flex items-center gap-1">
                        <span>{cleanBadge}</span>
                      </span>
                    )}
                    <span className="px-2 py-1 rounded-md text-[10px] font-medium bg-surface text-ink-secondary border border-line">
                      {job.type}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSaveJob(job.id)}
                    className="w-8 h-8 grid place-items-center rounded-lg text-ink-muted hover:text-accent-ink hover:bg-surface transition-colors"
                    title={isSaved ? 'Remove bookmark' : 'Save opening'}
                    aria-label={isSaved ? `Remove ${job.title} from saved openings` : `Save ${job.title}`}
                  >
                    {isSaved ? (
                      <BookmarkCheck className="w-4 h-4 text-accent-ink" strokeWidth={1.85} aria-hidden="true" />
                    ) : (
                      <Bookmark className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                    )}
                  </button>
                </div>

                {/* Role & Company */}
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-surface border border-line flex items-center justify-center text-xs font-semibold text-ink shrink-0 font-mono">
                      {getCompanyInitials(job.company)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-semibold text-ink group-hover:text-accent-ink transition-colors leading-snug line-clamp-2 m-0">
                        {job.title}
                      </h4>
                      <div className="flex items-center gap-1.5 text-xs text-ink-secondary pt-1">
                        <span className="font-medium text-ink truncate">{job.company}</span>
                        {job.verified && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-accent-ink shrink-0" strokeWidth={2} title="Verified" aria-label="Verified company" />
                        )}
                        <span className="text-[11px] text-ink-muted inline-flex items-center gap-0.5 font-mono ml-auto shrink-0">
                          <Star className="w-3 h-3 text-accent-ink fill-accent-ink" aria-hidden="true" />
                          <span>{job.companyRating || '4.3'}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Specs */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-surface border border-line">
                      <span className="text-[10px] text-ink-muted">
                        <span>Location</span>
                      </span>
                      <span className="font-medium text-ink text-[11px] truncate block mt-0.5">
                        {job.officeHub ? job.officeHub.split(',')[0] : job.location || 'India'}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-surface border border-line">
                      <span className="text-[10px] text-ink-muted">
                        <span>{isInternship ? 'Stipend' : 'Compensation'}</span>
                      </span>
                      <span className="font-medium text-ink text-[11px] truncate block mt-0.5">
                        {job.stipend || (isInternship ? '₹25k - ₹40k/mo' : '₹8 - ₹16 LPA')}
                      </span>
                    </div>
                  </div>

                  {/* Skill Match Bar */}
                  <div className="p-3 rounded-lg bg-surface border border-line space-y-2">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-ink-secondary font-medium">Skill alignment</span>
                      <span className="font-mono font-semibold text-accent-ink">
                        {job.matchPercentage || 78}%
                      </span>
                    </div>
                    <div className="w-full bg-elevated rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-accent h-1.5 rounded-full transition-all"
                        style={{ width: `${Math.max(job.matchPercentage || 75, 5)}%` }}
                      />
                    </div>
                  </div>

                  {/* Skill Pills */}
                  <div className="flex flex-wrap gap-1.5 max-h-16 overflow-hidden">
                    {(job.requiredSkills || ['React.js', 'Node.js']).slice(0, 4).map((skill, sIdx) => {
                      const isMatched = (job.matchedSkills || []).includes(skill);
                      return (
                        <span
                          key={sIdx}
                          className={`px-2 py-0.5 rounded text-[10px] font-mono inline-flex items-center gap-1 border ${
                            isMatched
                              ? 'bg-accent-soft text-accent-ink border-accent-border font-medium'
                              : 'bg-surface text-ink-secondary border-line'
                          }`}
                        >
                          {isMatched && <Check className="w-2.5 h-2.5" strokeWidth={2.5} aria-hidden="true" />}
                          <span>{skill}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Footer */}
                <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
                  <span className="text-[11px] text-ink-muted inline-flex items-center gap-1">
                    <span>{job.postedAgo || '2 days ago'}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => setSelectedJobModal(job)}
                    className="px-3.5 py-1.5 rounded-lg bg-elevated hover:bg-accent hover:text-white text-ink border border-line hover:border-accent text-xs font-medium transition-colors"
                  >
                    View details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick View Modal */}
      {selectedJobModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
          onClick={() => setSelectedJobModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="job-modal-title"
            className="bg-card p-6 rounded-xl max-w-xl w-full border border-line space-y-4 relative max-h-[90vh] overflow-y-auto shadow-[var(--shadow-modal)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-lg bg-surface border border-line flex items-center justify-center text-sm font-semibold font-mono text-ink shrink-0">
                  {getCompanyInitials(selectedJobModal.company)}
                </div>
                <div className="min-w-0">
                  <h3 id="job-modal-title" className="text-base font-semibold text-ink leading-snug m-0">
                    {selectedJobModal.title}
                  </h3>
                  <p className="text-xs text-ink-secondary mt-0.5 mb-0">
                    {selectedJobModal.company} • {selectedJobModal.officeHub || selectedJobModal.location} ({selectedJobModal.type})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJobModal(null)}
                aria-label="Close job details"
                className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-3 rounded-lg bg-surface border border-line">
                <span className="text-[10px] text-ink-muted block">Compensation</span>
                <span className="font-semibold text-ink text-xs mt-0.5 block">{selectedJobModal.stipend || 'Competitive'}</span>
              </div>
              <div className="p-3 rounded-lg bg-surface border border-line">
                <span className="text-[10px] text-ink-muted block">Type</span>
                <span className="font-semibold text-ink text-xs mt-0.5 block">{selectedJobModal.duration || 'Full-time'}</span>
              </div>
              <div className="p-3 rounded-lg bg-surface border border-line">
                <span className="text-[10px] text-ink-muted block">Match score</span>
                <span className="font-semibold text-accent-ink text-xs mt-0.5 block">{selectedJobModal.matchPercentage || 78}% fit</span>
              </div>
              <div className="p-3 rounded-lg bg-surface border border-line">
                <span className="text-[10px] text-ink-muted block">Openings</span>
                <span className="font-semibold text-ink text-xs mt-0.5 block">{selectedJobModal.openings || '4'} positions</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-ink uppercase tracking-wide m-0">
                Role Overview
              </h4>
              <p className="text-xs sm:text-[13px] text-ink-secondary leading-relaxed bg-surface p-3.5 rounded-lg border border-line m-0">
                {selectedJobModal.description || 'Join an engineering team building scalable, user-facing applications.'}
              </p>
            </div>

            <div className="pt-3 border-t border-line flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedJobModal(null)}
                className="px-4 py-2 rounded-lg bg-surface hover:bg-elevated text-ink text-xs font-medium transition-colors border border-line"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
