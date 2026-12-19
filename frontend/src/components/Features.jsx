
const features = [
  {
    icon: '🎨',
    title: 'Beautiful Templates',
    description:
      'Choose from professionally designed templates for your personal brand.'
  },
  {
    icon: '⚡',
    title: 'Easy Customization',
    description:
      'Customize colors, layouts, and content without writing code.'
  },
  {
    icon: '👁️',
    title: 'Live Preview',
    description:
      'See how your portfolio looks while making changes.'
  },
  {
    icon: '🔗',
    title: 'Shareable Portfolio',
    description:
      'Publish your portfolio and share it with recruiters and the world.'
  },
  {
    icon: '📁',
    title: 'Project Showcase',
    description:
      'Highlight your projects, technical skills, education, and achievements.'
  },
  {
    icon: '📄',
    title: 'Resume Integration',
    description:
      'Upload your resume and make it available for visitors to download.'
  }
];

function Features() {
  return (
    <section className="section features" id="features">
      <div className="section-heading">
        <span className="section-tag">WHY PORTFOLIOHUB?</span>
        <h2>Everything you need to stand out</h2>
        <p>
          Build your professional identity with simple,
          powerful tools designed for everyone.
        </p>
      </div>

      <div className="features-grid">
        {features.map((feature, index) => (
          <div className="feature-card" key={index}>
            <div className="feature-icon">{feature.icon}</div>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Features;
