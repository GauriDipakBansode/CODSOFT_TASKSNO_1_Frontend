
function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <span className="hero-tag">
          ✦ YOUR PERSONAL BRAND STARTS HERE
        </span>

        <h1>
          Your Skills. Your Story.
          <span> Your Portfolio.</span>
        </h1>

        <p>
          Build a stunning professional portfolio in minutes.
          Showcase your skills, projects, and achievements
          without writing a single line of code.
        </p>

        <div className="hero-actions">
          <a href="/register" className="btn btn-primary">
            Create Your Portfolio →
          </a>

          <a href="#templates" className="btn btn-outline">
            Explore Templates
          </a>
        </div>

        <div className="hero-note">
          ✨ Simple to create. Easy to customize. Ready to share.
        </div>
      </div>

      <div className="hero-visual">
        <div className="preview-card">
          <div className="preview-top">
            <span></span>
            <span></span>
            <span></span>
            <p>Portfolio Preview</p>
          </div>

          <div className="preview-body">
            <div className="preview-avatar">JD</div>
            <h2>John Doe</h2>
            <p className="preview-role">
              Full Stack Developer
            </p>

            <div className="preview-line"></div>

            <h3>About Me</h3>
            <p className="preview-description">
              Passionate developer building creative
              digital experiences.
            </p>

            <h3>My Skills</h3>
            <div className="preview-skills">
              <span>React</span>
              <span>Python</span>
              <span>SQL</span>
            </div>

            <h3>Featured Projects</h3>
            <div className="preview-projects">
              <div>Project One</div>
              <div>Project Two</div>
            </div>
          </div>
        </div>

        <div className="floating-label">
          ✓ Your portfolio is ready!
        </div>
      </div>
    </section>
  );
}

export default Hero;
