
const templates = [
  {
    name: 'Minimal',
    description: 'Clean and professional design',
    style: 'minimal'
  },
  {
    name: 'Creative',
    description: 'Express your personality',
    style: 'creative'
  },
  {
    name: 'Developer',
    description: 'Perfect for technical profiles',
    style: 'developer'
  }
];

function TemplatesShowcase() {
  return (
    <section className="section templates" id="templates">
      <div className="section-heading">
        <span className="section-tag">EXPLORE DESIGNS</span>
        <h2>Find a style that feels like you</h2>
        <p>
          Choose a design that reflects your personality
          and professional identity.
        </p>
      </div>

      <div className="templates-grid">
        {templates.map((template) => (
          <div className="template-card" key={template.style}>
            <div className={`template-preview ${template.style}`}>
              <div className="mockup-nav"></div>
              <div className="mockup-heading"></div>
              <div className="mockup-text"></div>
              <div className="mockup-content">
                <div></div>
                <div></div>
              </div>
            </div>

            <div className="template-info">
              <div>
                <h3>{template.name}</h3>
                <p>{template.description}</p>
              </div>
              <span>→</span>
            </div>
          </div>
        ))}
      </div>

      <div className="template-cta">
        <a href="/register" className="btn btn-primary">
          Explore All Templates →
        </a>
      </div>
    </section>
  );
}

export default TemplatesShowcase;
