
function Footer() {
  return (
    <footer className="footer" id="about">
      <div className="footer-content">
        <div>
          <a href="#home" className="logo">
            Portfolio<span>Hub.</span>
          </a>
          <p>
            Create a professional online presence
            and showcase your journey to the world.
          </p>
        </div>

        <div className="footer-links">
          <h4>Explore</h4>
          <a href="#features">Features</a>
          <a href="#templates">Templates</a>
          <a href="#how-it-works">How it works</a>
        </div>

        <div className="footer-links">
          <h4>Get Started</h4>
          <a href="/register">Create Portfolio</a>
          <a href="/login">Login</a>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} PortfolioHub. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
