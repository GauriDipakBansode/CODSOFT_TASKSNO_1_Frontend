import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ContentSection from '../components/builder/ContentSection';
import PortfolioPreview from '../components/builder/PortfolioPreview';
import { useAuth } from '../context/AuthContext';
import {
  createEducation,
  createExperience,
  createPortfolio,
  createProject,
  createSkill,
  createSocialLink,
  deleteEducation,
  deleteExperience,
  deleteProject,
  deleteSkill,
  deleteSocialLink,
  getPortfolio,
  getPortfolioEducation,
  getPortfolioExperiences,
  getPortfolioProjects,
  getPortfolioSkills,
  getPortfolioSocialLinks,
  getTemplates,
  setPortfolioTemplate,
  updatePortfolio,
  updatePortfolioPublishStatus,
} from '../services/portfolioService';

function makeSlug(title) {
  return title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'your-portfolio';
}

function blankToNull(value) {
  const trimmed = value.trim();
  return trimmed || null;
}

export default function PortfolioBuilder() {
  const { portfolioId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({ title: '', tagline: '', bio: '', slug: '', isPublished: false });
  const [loading, setLoading] = useState(Boolean(portfolioId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [education, setEducation] = useState([]);
  const [socialLinks, setSocialLinks] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [projectForm, setProjectForm] = useState({ title: '', short_description: '', project_url: '' });
  const [skillForm, setSkillForm] = useState({ name: '', category: '' });
  const [experienceForm, setExperienceForm] = useState({ company: '', role: '', start_date: '', description: '' });
  const [educationForm, setEducationForm] = useState({ institution: '', degree: '', field_of_study: '' });
  const [socialForm, setSocialForm] = useState({ platform: 'github', url: '' });
  const [contentSaving, setContentSaving] = useState(false);

  useEffect(() => {
    if (!portfolioId) return undefined;
    let active = true;
    Promise.all([
      getPortfolio(portfolioId),
      getPortfolioProjects(portfolioId),
      getPortfolioSkills(portfolioId),
      getPortfolioExperiences(portfolioId),
      getPortfolioEducation(portfolioId),
      getPortfolioSocialLinks(portfolioId),
      getTemplates().catch(() => []),
    ])
      .then(([portfolio, portfolioProjects, portfolioSkills, portfolioExperiences, portfolioEducation, portfolioLinks, templateList]) => {
        if (!active) return;
        setForm({
          title: portfolio.title || '',
          tagline: portfolio.tagline || '',
          bio: portfolio.bio || '',
          slug: portfolio.slug || '',
          isPublished: Boolean(portfolio.is_published),
        });
        setProjects(portfolioProjects);
        setSkills(portfolioSkills);
        setExperiences(portfolioExperiences);
        setEducation(portfolioEducation);
        setSocialLinks(portfolioLinks);
        setTemplates(templateList);
        setSelectedTemplate(templateList.find((template) => template.id === portfolio.template_id) || null);
      })
      .catch((loadError) => { if (active) setError(loadError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [portfolioId]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    const title = form.title.trim();
    if (title.length < 2 || title.length > 150) {
      setError('Portfolio title must be between 2 and 150 characters.');
      return;
    }
    setSaving(true);
    try {
      const values = { title, tagline: blankToNull(form.tagline), bio: blankToNull(form.bio) };
      if (portfolioId) {
        const updated = await updatePortfolio(portfolioId, values);
        setForm((current) => ({ ...current, slug: updated.slug || current.slug }));
        setNotice('Introduction saved.');
      } else {
        const created = await createPortfolio(values);
        navigate(`/builder/${created.id}`, { replace: true });
      }
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveContent(event, createItem, setItems, reset) {
    event.preventDefault();
    setError('');
    setNotice('');
    setContentSaving(true);
    try {
      const created = await createItem();
      setItems((items) => [...items, created]);
      reset();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setContentSaving(false);
    }
  }

  async function removeItem(label, item, deleteItem, setItems) {
    if (!window.confirm(`Delete ${label}?`)) return;
    setError('');
    try {
      await deleteItem(portfolioId, item.id);
      setItems((items) => items.filter((row) => row.id !== item.id));
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  async function togglePublish() {
    setError('');
    setNotice('');
    setContentSaving(true);
    try {
      const updated = await updatePortfolioPublishStatus(portfolioId, !form.isPublished);
      setForm((current) => ({
        ...current,
        isPublished: Boolean(updated.is_published),
        slug: updated.slug || current.slug,
      }));
      setNotice(updated.is_published ? 'Portfolio published.' : 'Portfolio moved to drafts.');
    } catch (publishError) {
      setError(publishError.message);
    } finally {
      setContentSaving(false);
    }
  }

  async function chooseTemplate(template) {
    setError('');
    setNotice('');
    setContentSaving(true);
    try {
      await setPortfolioTemplate(portfolioId, template.id);
      setSelectedTemplate(template);
      setNotice(`${template.name} selected.`);
    } catch (selectError) {
      setError(selectError.message);
    } finally {
      setContentSaving(false);
    }
  }

  if (loading) return <main className="builder-page"><p role="status">Loading portfolio…</p></main>;

  return (
    <main className="builder-page">
      <div className="builder-grid">
        <section className="builder-editor" aria-labelledby="builder-title">
          <Link to="/dashboard">← Dashboard</Link>
          <p className="section-tag" style={{ marginTop: 20 }}>PORTFOLIO BUILDER</p>
          <h1 id="builder-title">{portfolioId ? 'Edit your portfolio' : 'Start your portfolio'}</h1>
          <p className="auth-subtitle">Save your introduction, then add the sections visitors will see.</p>
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="portfolio-title">Portfolio title</label>
              <input id="portfolio-title" required minLength={2} maxLength={150} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} aria-describedby="portfolio-slug" />
              <small id="portfolio-slug">Public URL: /p/{form.slug || makeSlug(form.title)}</small>
            </div>
            <div className="form-group">
              <label htmlFor="portfolio-tagline">Headline</label>
              <input id="portfolio-tagline" maxLength={250} value={form.tagline} onChange={(event) => setForm({ ...form, tagline: event.target.value })} placeholder="e.g. Product designer building useful tools" />
            </div>
            <div className="form-group">
              <label htmlFor="portfolio-bio">Introduction</label>
              <textarea id="portfolio-bio" maxLength={2000} rows={5} value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} />
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            {notice && <p className="form-success" role="status">{notice}</p>}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save introduction'}</button>
              {portfolioId && (
                <button className="btn btn-outline" type="button" disabled={contentSaving} onClick={togglePublish}>
                  {form.isPublished ? 'Unpublish' : 'Publish'}
                </button>
              )}
            </div>
          </form>

          {portfolioId && (
            <>
              <ContentSection
                headingId="projects-title"
                title="Projects"
                items={projects}
                renderItem={(project) => <span><strong>{project.title}</strong>{project.short_description && <><br />{project.short_description}</>}</span>}
                onDelete={(item) => removeItem(item.title, item, deleteProject, setProjects)}
              >
                <form onSubmit={(event) => saveContent(event, () => createProject(portfolioId, {
                  title: projectForm.title.trim(),
                  short_description: blankToNull(projectForm.short_description),
                  project_url: blankToNull(projectForm.project_url),
                }), setProjects, () => setProjectForm({ title: '', short_description: '', project_url: '' }))}>
                  <div className="form-group"><label htmlFor="project-name">Project name</label><input id="project-name" required minLength={2} maxLength={150} value={projectForm.title} onChange={(event) => setProjectForm({ ...projectForm, title: event.target.value })} /></div>
                  <div className="form-group"><label htmlFor="project-summary">Short description</label><input id="project-summary" maxLength={500} value={projectForm.short_description} onChange={(event) => setProjectForm({ ...projectForm, short_description: event.target.value })} /></div>
                  <div className="form-group"><label htmlFor="project-url">Project URL</label><input id="project-url" type="url" placeholder="https://example.com" value={projectForm.project_url} onChange={(event) => setProjectForm({ ...projectForm, project_url: event.target.value })} /></div>
                  <button type="submit" className="btn btn-outline" disabled={contentSaving}>Add project</button>
                </form>
              </ContentSection>

              <ContentSection
                headingId="skills-title"
                title="Skills"
                items={skills}
                renderItem={(skill) => <span>{skill.name}{skill.category ? ` · ${skill.category}` : ''}</span>}
                onDelete={(item) => removeItem(item.name, item, deleteSkill, setSkills)}
              >
                <form onSubmit={(event) => saveContent(event, () => createSkill(portfolioId, {
                  name: skillForm.name.trim(),
                  category: blankToNull(skillForm.category),
                }), setSkills, () => setSkillForm({ name: '', category: '' }))}>
                  <div className="form-group"><label htmlFor="skill-name">Skill</label><input id="skill-name" required maxLength={100} value={skillForm.name} onChange={(event) => setSkillForm({ ...skillForm, name: event.target.value })} /></div>
                  <div className="form-group"><label htmlFor="skill-category">Category</label><input id="skill-category" maxLength={100} placeholder="e.g. Design" value={skillForm.category} onChange={(event) => setSkillForm({ ...skillForm, category: event.target.value })} /></div>
                  <button type="submit" className="btn btn-outline" disabled={contentSaving}>Add skill</button>
                </form>
              </ContentSection>

              <ContentSection
                headingId="experience-title"
                title="Work experience"
                items={experiences}
                renderItem={(item) => <span><strong>{item.role}</strong> at {item.company}</span>}
                onDelete={(item) => removeItem(`${item.role} at ${item.company}`, item, deleteExperience, setExperiences)}
              >
                <form onSubmit={(event) => saveContent(event, () => createExperience(portfolioId, {
                  company: experienceForm.company.trim(),
                  role: experienceForm.role.trim(),
                  start_date: blankToNull(experienceForm.start_date),
                  description: blankToNull(experienceForm.description),
                }), setExperiences, () => setExperienceForm({ company: '', role: '', start_date: '', description: '' }))}>
                  <div className="form-group"><label htmlFor="experience-company">Company</label><input id="experience-company" required maxLength={160} value={experienceForm.company} onChange={(event) => setExperienceForm({ ...experienceForm, company: event.target.value })} /></div>
                  <div className="form-group"><label htmlFor="experience-role">Role</label><input id="experience-role" required maxLength={160} value={experienceForm.role} onChange={(event) => setExperienceForm({ ...experienceForm, role: event.target.value })} /></div>
                  <div className="form-group"><label htmlFor="experience-start">Start date</label><input id="experience-start" type="date" value={experienceForm.start_date} onChange={(event) => setExperienceForm({ ...experienceForm, start_date: event.target.value })} /></div>
                  <div className="form-group"><label htmlFor="experience-description">Description</label><textarea id="experience-description" maxLength={5000} rows={3} value={experienceForm.description} onChange={(event) => setExperienceForm({ ...experienceForm, description: event.target.value })} /></div>
                  <button type="submit" className="btn btn-outline" disabled={contentSaving}>Add experience</button>
                </form>
              </ContentSection>

              <ContentSection
                headingId="education-title"
                title="Education"
                items={education}
                renderItem={(item) => <span><strong>{item.institution}</strong>{item.degree ? ` · ${item.degree}` : ''}</span>}
                onDelete={(item) => removeItem(item.institution, item, deleteEducation, setEducation)}
              >
                <form onSubmit={(event) => saveContent(event, () => createEducation(portfolioId, {
                  institution: educationForm.institution.trim(),
                  degree: blankToNull(educationForm.degree),
                  field_of_study: blankToNull(educationForm.field_of_study),
                }), setEducation, () => setEducationForm({ institution: '', degree: '', field_of_study: '' }))}>
                  <div className="form-group"><label htmlFor="education-school">School or college</label><input id="education-school" required maxLength={200} value={educationForm.institution} onChange={(event) => setEducationForm({ ...educationForm, institution: event.target.value })} /></div>
                  <div className="form-group"><label htmlFor="education-degree">Degree</label><input id="education-degree" maxLength={160} value={educationForm.degree} onChange={(event) => setEducationForm({ ...educationForm, degree: event.target.value })} /></div>
                  <div className="form-group"><label htmlFor="education-field">Field of study</label><input id="education-field" maxLength={160} value={educationForm.field_of_study} onChange={(event) => setEducationForm({ ...educationForm, field_of_study: event.target.value })} /></div>
                  <button type="submit" className="btn btn-outline" disabled={contentSaving}>Add education</button>
                </form>
              </ContentSection>

              <ContentSection
                headingId="social-title"
                title="Social links"
                items={socialLinks}
                renderItem={(item) => <span>{item.platform}</span>}
                onDelete={(item) => removeItem(item.platform, item, deleteSocialLink, setSocialLinks)}
              >
                <form onSubmit={(event) => saveContent(event, () => createSocialLink(portfolioId, {
                  platform: socialForm.platform,
                  url: socialForm.url.trim(),
                }), setSocialLinks, () => setSocialForm({ platform: 'github', url: '' }))}>
                  <div className="form-group">
                    <label htmlFor="social-platform">Platform</label>
                    <select id="social-platform" value={socialForm.platform} onChange={(event) => setSocialForm({ ...socialForm, platform: event.target.value })}>
                      <option value="github">GitHub</option>
                      <option value="linkedin">LinkedIn</option>
                      <option value="twitter">Twitter</option>
                      <option value="website">Website</option>
                    </select>
                  </div>
                  <div className="form-group"><label htmlFor="social-url">URL</label><input id="social-url" type="url" required placeholder="https://github.com/your-name" value={socialForm.url} onChange={(event) => setSocialForm({ ...socialForm, url: event.target.value })} /></div>
                  <button type="submit" className="btn btn-outline" disabled={contentSaving}>Add link</button>
                </form>
              </ContentSection>

              <section className="builder-section" aria-labelledby="template-title">
                <h2 id="template-title">Template</h2>
                <div className="template-choices">
                  {templates.map((template) => (
                    <button
                      key={template.id}
                      type="button"
                      className={selectedTemplate?.id === template.id ? 'btn btn-primary' : 'btn btn-outline'}
                      disabled={contentSaving}
                      onClick={() => chooseTemplate(template)}
                    >
                      {template.name}
                    </button>
                  ))}
                </div>
                {templates.length === 0 && <p className="builder-empty">No templates are available yet.</p>}
              </section>
            </>
          )}
        </section>

        <aside className="builder-preview-card">
          <PortfolioPreview
            title={form.title}
            ownerName={user?.full_name}
            tagline={form.tagline}
            bio={form.bio}
            template={selectedTemplate}
            projects={projects}
            skills={skills}
            experiences={experiences}
            education={education}
            socialLinks={socialLinks}
          />
          {form.isPublished && form.slug && (
            <p style={{ marginTop: 16 }}><Link to={`/p/${form.slug}`}>Open published page</Link></p>
          )}
        </aside>
      </div>
    </main>
  );
}
