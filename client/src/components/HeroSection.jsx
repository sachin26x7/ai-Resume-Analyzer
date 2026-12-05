export default function HeroSection({ onScrollToUpload, onExploreFeatures }) {
  return (
    <section className="hero-section">
      <div className="site-container hero-layout">
        <div className="hero-copy">
          <div className="hero-proof">
            <span>Structured ATS evaluation &amp; role alignment</span>
          </div>
          <h1>
            Your next opportunity starts with a <span>stronger resume.</span>
          </h1>
          <p>
            Evaluate ATS compatibility, uncover missing skills against your target role,
            and turn vague bullet points into measurable achievements.
          </p>
          <div className="hero-actions">
            <button type="button" className="primary-action" onClick={onScrollToUpload}>
              Analyze my resume
            </button>
            <button type="button" className="secondary-action" onClick={onExploreFeatures}>
              How scoring works
            </button>
          </div>
          <div className="hero-meta">
            <span>PDF, DOCX &amp; TXT supported</span>
            <span>4-factor transparent scoring</span>
          </div>
        </div>

        <div className="hero-visual" aria-label="Resume analysis preview">
          <div className="preview-topline">
            <div>
              <strong>Resume Audit</strong>
              <small>Full Stack Engineer</small>
            </div>
            <span className="preview-status">
              <span /> Ready
            </span>
          </div>

          <div className="preview-document">
            <div className="document-header">
              <div>
                <i className="document-line wide" />
                <i className="document-line medium" />
              </div>
              <span className="document-score-pill">86% ATS</span>
            </div>

            <div className="document-section">
              <i className="document-label" />
              <i className="document-line full" />
              <i className="document-line long" />
              <i className="document-line medium" />
            </div>

            <div className="document-section">
              <i className="document-label" />
              <i className="document-line full" />
              <i className="document-line long" />
              <i className="document-line short" />
            </div>

            <div className="document-section">
              <i className="document-label" />
              <div className="document-tags">
                <span>React.js</span>
                <span>Node.js</span>
                <span>TypeScript</span>
                <span>MongoDB</span>
              </div>
            </div>
          </div>

          <div className="preview-insight">
            <strong>Actionable recommendations</strong>
            <small>Keywords, structure &amp; bullet optimization</small>
          </div>
        </div>
      </div>
    </section>
  );
}
