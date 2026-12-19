import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { getTemplates, setPortfolioTemplate } from '../services/portfolioService';

export default function Templates() {
  const [searchParams] = useSearchParams();
  const portfolioId = searchParams.get('portfolio_id');
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    getTemplates()
      .then((items) => { if (active) setTemplates(items); })
      .catch((loadError) => { if (active) setError(loadError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function chooseTemplate(template) {
    if (!portfolioId) return;
    setSaving(template.id);
    setError('');
    setNotice('');
    try {
      await setPortfolioTemplate(portfolioId, template.id);
      setNotice(`${template.name} selected for your portfolio.`);
    } catch (selectError) {
      setError(selectError.message);
    } finally {
      setSaving(null);
    }
  }

  return (
    <MainLayout>
      <section className="section">
        <div className="section-heading">
          <span className="section-tag">PORTFOLIO STYLES</span>
          <h1>Choose a starting point</h1>
          <p>Pick a responsive layout for your portfolio. You can change it later.</p>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {notice && <p className="form-success" role="status">{notice}</p>}
        {loading ? <p role="status">Loading templates…</p> : templates.length === 0 ? (
          <p>No active templates are available yet. Apply the database migrations to seed the starter templates.</p>
        ) : (
          <div className="templates-grid">
            {templates.map((template) => (
              <article className="template-card" key={template.id}>
                <div className={`template-preview ${template.slug.includes('developer') ? 'developer' : template.slug.includes('creative') ? 'creative' : ''}`} aria-hidden="true">
                  <div className="mockup-nav" />
                  <div className="mockup-heading" />
                  <div className="mockup-text" />
                  <div className="mockup-content"><div /><div /></div>
                </div>
                <div className="template-info">
                  <div><h2>{template.name}</h2><p>{template.description}</p></div>
                </div>
                <div style={{ padding: '0 20px 20px' }}>
                  {portfolioId ? (
                    <button className="btn btn-primary" type="button" disabled={saving !== null} onClick={() => chooseTemplate(template)}>
                      {saving === template.id ? 'Selecting…' : 'Use this template'}
                    </button>
                  ) : <Link className="btn btn-outline" to="/dashboard">Choose for a portfolio</Link>}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </MainLayout>
  );
}
