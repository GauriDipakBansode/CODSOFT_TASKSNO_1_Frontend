import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPublicPortfolio } from '../services/portfolioService';

export default function PublicPortfolio() {
  const { slug } = useParams();
  const [portfolio, setPortfolio] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [shareNotice, setShareNotice] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    getPublicPortfolio(slug)
      .then((data) => { if (active) setPortfolio(data); })
      .catch((loadError) => { if (active) setError(loadError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    if (!portfolio) return undefined;
    const previousTitle = document.title;
    document.title = `${portfolio.seo_title || portfolio.title} | PortfolioHub`;
    let description = document.querySelector('meta[name="description"]');
    const hadDescription = Boolean(description);
    if (!description) {
      description = document.createElement('meta');
      description.name = 'description';
      document.head.appendChild(description);
    }
    const previousDescription = description.content;
    description.content = portfolio.seo_description || portfolio.bio || `${portfolio.title}, by ${portfolio.owner_name}.`;
    const managed = [];
    const setMeta = (selector, create, content) => {
      let element = document.head.querySelector(selector);
      const existed = Boolean(element);
      if (!element) {
        element = document.createElement(create.tag);
        if (create.name) element.name = create.name;
        if (create.property) element.setAttribute('property', create.property);
        document.head.appendChild(element);
      }
      const old = element.content;
      element.content = content;
      managed.push(() => { if (existed) element.content = old; else element.remove(); });
    };
    const pageUrl = `${window.location.origin}/p/${encodeURIComponent(portfolio.slug)}`;
    setMeta('meta[property="og:title"]', { tag: 'meta', property: 'og:title' }, portfolio.seo_title || portfolio.title);
    setMeta('meta[property="og:description"]', { tag: 'meta', property: 'og:description' }, description.content);
    setMeta('meta[property="og:type"]', { tag: 'meta', property: 'og:type' }, 'profile');
    setMeta('meta[property="og:url"]', { tag: 'meta', property: 'og:url' }, pageUrl);
    setMeta('meta[name="twitter:card"]', { tag: 'meta', name: 'twitter:card' }, 'summary');
    let canonical = document.head.querySelector('link[rel="canonical"]');
    const hadCanonical = Boolean(canonical);
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    const oldCanonical = canonical.href;
    canonical.href = pageUrl;
    const jsonLd = document.createElement('script');
    jsonLd.type = 'application/ld+json';
    jsonLd.dataset.portfoliohub = 'portfolio';
    jsonLd.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: portfolio.owner_name, jobTitle: portfolio.tagline, url: pageUrl });
    document.head.appendChild(jsonLd);
    return () => {
      document.title = previousTitle;
      if (hadDescription) description.content = previousDescription;
      else description.remove();
      managed.forEach((restore) => restore());
      if (hadCanonical) canonical.href = oldCanonical; else canonical.remove();
      jsonLd.remove();
    };
  }, [portfolio]);

  if (loading) return <main className="section"><p role="status">Loading portfolio…</p></main>;
  if (error) return (
    <main className="section" style={{ textAlign: 'center' }}>
      <h1>Portfolio unavailable</h1>
      <p role="alert">{error}</p>
      <Link className="btn btn-primary" to="/">Visit PortfolioHub</Link>
    </main>
  );

  return (
    <main className={`section public-portfolio template-${portfolio.template_slug || 'minimal-professional'}`} style={{ maxWidth: 900, margin: '0 auto', '--portfolio-accent': portfolio.theme?.accent || '#6554d9', fontFamily: portfolio.theme?.font === 'serif' ? 'Georgia, serif' : portfolio.theme?.font === 'mono' ? 'ui-monospace, monospace' : 'Arial, sans-serif' }}>
      <p className="section-tag">PORTFOLIO</p>
      <h1>{portfolio.title}</h1>
      <p style={{ fontSize: 18, margin: '12px 0 28px' }}>{portfolio.owner_name}</p>
      {portfolio.tagline && <p style={{ fontSize: 20, marginBottom: 12 }}>{portfolio.tagline}</p>}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
        <button className="btn btn-outline" type="button" onClick={async () => {
          const url = window.location.href;
          try {
            if (navigator.share) await navigator.share({ title: portfolio.title, url });
            else { await navigator.clipboard.writeText(url); setShareNotice('Link copied.'); }
          } catch { setShareNotice('Could not share this link.'); }
        }}>Share portfolio</button>
        <span>{portfolio.view_count} views</span>
        {shareNotice && <span role="status">{shareNotice}</span>}
      </div>
      {portfolio.bio && <section aria-label="Introduction"><h2>About</h2><p>{portfolio.bio}</p></section>}
      {portfolio.projects.length > 0 && (
        <section aria-labelledby="public-projects" style={{ marginTop: 36 }}>
          <h2 id="public-projects">Projects</h2>
          <div className="features-grid" style={{ marginTop: 16 }}>
            {portfolio.projects.map((project) => (
              <article className="feature-card" key={`${project.title}-${project.project_url || ''}`}>
                {project.image_url && <img src={project.image_url} alt="" loading="lazy" style={{ width: '100%', borderRadius: 8 }} />}
                <h3>{project.title}</h3>
                <p>{project.short_description || project.description}</p>
                <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                  {project.project_url && <a href={project.project_url} target="_blank" rel="noreferrer">View project</a>}
                  {project.github_url && <a href={project.github_url} target="_blank" rel="noreferrer">Source code</a>}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      {portfolio.skills.length > 0 && (
        <section aria-labelledby="public-skills" style={{ marginTop: 36 }}>
          <h2 id="public-skills">Skills</h2>
          <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 10, listStyle: 'none', marginTop: 12 }}>
            {portfolio.skills.map((skill, index) => <li key={`${skill.name}-${index}`} className="btn btn-outline">{skill.name}</li>)}
          </ul>
        </section>
      )}
      {portfolio.social_links.length > 0 && (
        <nav aria-label="Social links" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 36 }}>
          {portfolio.social_links.map((link) => <a key={link.platform} href={link.url} target="_blank" rel="noreferrer">{link.platform}</a>)}
        </nav>
      )}
      {portfolio.experiences.length > 0 && (
        <section aria-labelledby="public-experience" style={{ marginTop: 36 }}>
          <h2 id="public-experience">Experience</h2>
          {portfolio.experiences.map((item, index) => <article key={`${item.company}-${item.role}-${index}`} style={{ marginTop: 16 }}><h3>{item.role} · {item.company}</h3>{item.location && <p>{item.location}</p>}{item.description && <p>{item.description}</p>}</article>)}
        </section>
      )}
      {portfolio.education.length > 0 && (
        <section aria-labelledby="public-education" style={{ marginTop: 36 }}>
          <h2 id="public-education">Education</h2>
          {portfolio.education.map((item, index) => <article key={`${item.institution}-${index}`} style={{ marginTop: 16 }}><h3>{item.institution}</h3><p>{[item.degree, item.field_of_study].filter(Boolean).join(' · ')}</p>{item.description && <p>{item.description}</p>}</article>)}
        </section>
      )}
    </main>
  );
}
