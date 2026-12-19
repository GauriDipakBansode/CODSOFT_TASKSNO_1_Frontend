function themeFromTemplate(template) {
  if (!template?.configuration) return {};
  try {
    const theme = JSON.parse(template.configuration);
    return theme && typeof theme === 'object' ? theme : {};
  } catch {
    return {};
  }
}

export default function PortfolioPreview({
  title,
  ownerName,
  tagline,
  bio,
  template,
  projects,
  skills,
  experiences,
  education,
  socialLinks,
}) {
  const theme = themeFromTemplate(template);
  const accent = theme.accent || '#6554d9';

  return (
    <article
      className="builder-preview"
      aria-label="Live preview"
      style={{ '--portfolio-accent': accent }}
    >
      <p className="section-tag">LIVE PREVIEW</p>
      <h2>{title || 'Your portfolio title'}</h2>
      <p className="builder-preview-owner">{ownerName || 'Your name'}</p>
      {tagline && <p className="builder-preview-tagline">{tagline}</p>}
      {template && <p className="builder-preview-template">Template: {template.name}</p>}
      {bio && (
        <section>
          <h3>About</h3>
          <p>{bio}</p>
        </section>
      )}
      {projects.length > 0 && (
        <section>
          <h3>Projects</h3>
          {projects.map((project) => (
            <div key={project.id}>
              <strong>{project.title}</strong>
              {project.short_description && <p>{project.short_description}</p>}
            </div>
          ))}
        </section>
      )}
      {skills.length > 0 && (
        <section>
          <h3>Skills</h3>
          <ul>
            {skills.map((skill) => (
              <li key={skill.id}>{skill.name}{skill.category ? ` · ${skill.category}` : ''}</li>
            ))}
          </ul>
        </section>
      )}
      {experiences.length > 0 && (
        <section>
          <h3>Experience</h3>
          {experiences.map((item) => (
            <div key={item.id}>
              <strong>{item.role} · {item.company}</strong>
              {item.description && <p>{item.description}</p>}
            </div>
          ))}
        </section>
      )}
      {education.length > 0 && (
        <section>
          <h3>Education</h3>
          {education.map((item) => (
            <div key={item.id}>
              <strong>{item.institution}</strong>
              <p>{[item.degree, item.field_of_study].filter(Boolean).join(' · ')}</p>
            </div>
          ))}
        </section>
      )}
      {socialLinks.length > 0 && (
        <section>
          <h3>Links</h3>
          <ul>
            {socialLinks.map((link) => <li key={link.id}>{link.platform}</li>)}
          </ul>
        </section>
      )}
    </article>
  );
}
