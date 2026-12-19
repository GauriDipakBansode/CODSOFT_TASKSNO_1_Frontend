
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

import {
  getMyPortfolios,
  createPortfolio,
  updatePortfolio,
  updatePortfolioPublishStatus,
  deletePortfolio,
} from '../services/portfolioService';

import '../styles/Dashboard.css';

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPortfolio, setEditingPortfolio] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    bio: '',
  });

  const fullName = user?.full_name?.trim() || 'Creator';
  const firstName = fullName.split(/\s+/)[0];

  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name[0].toUpperCase())
    .join('');

  // Load portfolios from the backend.
  const loadPortfolios = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getMyPortfolios();
      setPortfolios(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolios();
  }, [loadPortfolios]);

  // Calculate live dashboard statistics.
  const totalPortfolios = portfolios.length;

  const publishedPortfolios = portfolios.filter(
    (portfolio) => portfolio.is_published
  ).length;

  const draftPortfolios = totalPortfolios - publishedPortfolios;

  // Logout.
  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // Open the portfolio creation modal.
  const openCreateModal = () => {
    setEditingPortfolio(null);
    setFormData({ title: '', bio: '' });
    setError('');
    setModalOpen(true);
    setMobileMenuOpen(false);
  };

  // Open the portfolio editing modal.
  const openEditModal = (portfolio) => {
    setEditingPortfolio(portfolio);
    setFormData({
      title: portfolio.title,
      bio: portfolio.bio || '',
    });
    setError('');
    setModalOpen(true);
  };

  // Close the modal.
  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingPortfolio(null);
    setFormData({ title: '', bio: '' });
  };

  // Create or update a portfolio.
  const handlePortfolioSubmit = async (event) => {
    event.preventDefault();

    const title = formData.title.trim();

    if (title.length < 2) {
      setError('Portfolio title must contain at least 2 characters.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      if (editingPortfolio) {
        await updatePortfolio(editingPortfolio.id, {
          title,
          bio: formData.bio.trim() || null,
        });

        setNotice('Portfolio updated successfully!');
      } else {
        await createPortfolio({
          title,
          bio: formData.bio.trim() || null,
        });

        setNotice('Portfolio created successfully!');
      }

      setModalOpen(false);
      setEditingPortfolio(null);
      setFormData({ title: '', bio: '' });

      await loadPortfolios();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Publish or unpublish.
  const handlePublishToggle = async (portfolio) => {
    try {
      setError('');
      setNotice('');

      await updatePortfolioPublishStatus(
        portfolio.id,
        !portfolio.is_published
      );

      setNotice(
        portfolio.is_published
          ? 'Portfolio moved to drafts.'
          : 'Portfolio published successfully!'
      );

      await loadPortfolios();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete a portfolio.
  const handleDelete = async (portfolio) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${portfolio.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setError('');
      setNotice('');

      await deletePortfolio(portfolio.id);

      setNotice('Portfolio deleted successfully!');
      await loadPortfolios();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="dashboard-layout">

      {/* Mobile backdrop */}
      <button
        type="button"
        className={`dashboard-backdrop ${
          mobileMenuOpen ? 'is-visible' : ''
        }`}
        onClick={() => setMobileMenuOpen(false)}
        aria-label="Close navigation menu"
      />

      {/* Sidebar */}
      <aside
        className={`dashboard-sidebar ${
          mobileMenuOpen ? 'is-open' : ''
        }`}
      >
        <Link to="/" className="dashboard-brand">
          Portfolio<span>Hub.</span>
        </Link>

        <p className="dashboard-menu-label">WORKSPACE</p>

        <nav className="dashboard-nav">
          <button
            type="button"
            className="dashboard-nav-item active"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="dashboard-nav-icon">▦</span>
            Dashboard
          </button>

          <button
            type="button"
            className="dashboard-nav-item"
            onClick={() => {
              document.getElementById('my-portfolios')?.scrollIntoView({
                behavior: 'smooth',
              });
              setMobileMenuOpen(false);
            }}
          >
            <span className="dashboard-nav-icon">▤</span>
            My Portfolios
          </button>

          <Link to="/templates" className="dashboard-nav-item" onClick={() => setMobileMenuOpen(false)}>
            <span className="dashboard-nav-icon">◈</span>
            Templates
          </Link>
        </nav>

        <div className="dashboard-sidebar-bottom">
          <p className="dashboard-menu-label">ACCOUNT</p>

          <Link to="/account" className="dashboard-nav-item" onClick={() => setMobileMenuOpen(false)}>
            <span className="dashboard-nav-icon">⚙</span>
            Profile Settings
          </Link>

          <button
            type="button"
            className="dashboard-nav-item dashboard-logout"
            onClick={handleLogout}
          >
            <span className="dashboard-nav-icon">↪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="dashboard-main">

        {/* Topbar */}
        <header className="dashboard-topbar">
          <div className="dashboard-topbar-left">
            <button
              type="button"
              className="dashboard-mobile-toggle"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              ☰
            </button>

            <p className="dashboard-breadcrumb">
              Workspace / <strong>Dashboard</strong>
            </p>
          </div>

          <div className="dashboard-user">
            <div className="dashboard-avatar">
              {initials || 'U'}
            </div>

            <div className="dashboard-user-info">
              <p>{fullName}</p>
              <span>Portfolio Creator</span>
            </div>
          </div>
        </header>

        {/* Welcome */}
        <section className="dashboard-welcome">
          <div>
            <p className="dashboard-eyebrow">
              YOUR CREATIVE WORKSPACE
            </p>

            <h1>Welcome back, {firstName}!</h1>

            <p>
              Ready to build something amazing? Let's create
              your professional portfolio.
            </p>
          </div>

          <button
            type="button"
            className="dashboard-primary-btn"
            onClick={openCreateModal}
          >
            <span>＋</span>
            Create New Portfolio
          </button>
        </section>

        {notice && (
          <div className="dashboard-notice" role="status">
            {notice}
            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        )}

        {error && !modalOpen && (
          <div className="dashboard-error" role="alert">
            {error}
            <button type="button" onClick={loadPortfolios}>
              Retry
            </button>
          </div>
        )}

        {/* Statistics */}
        <section className="dashboard-stats">
          <div className="dashboard-stat-card">
            <div className="dashboard-stat-top">
              <span className="dashboard-stat-icon">▤</span>
            </div>
            <h2>{loading ? '—' : totalPortfolios}</h2>
            <p>Total Portfolios</p>
          </div>

          <div className="dashboard-stat-card">
            <div className="dashboard-stat-top">
              <span className="dashboard-stat-icon">✓</span>
            </div>
            <h2>{loading ? '—' : publishedPortfolios}</h2>
            <p>Published Portfolios</p>
          </div>

          <div className="dashboard-stat-card">
            <div className="dashboard-stat-top">
              <span className="dashboard-stat-icon">◷</span>
            </div>
            <h2>{loading ? '—' : draftPortfolios}</h2>
            <p>Draft Portfolios</p>
          </div>
        </section>

        {/* Portfolio list and quick guide */}
        <section className="dashboard-content-grid">

          <div className="dashboard-panel" id="my-portfolios">
            <div className="dashboard-panel-heading">
              <div>
                <h2>My Portfolios</h2>
                <p>Manage and organize your portfolios.</p>
              </div>

              <button
                type="button"
                className="dashboard-small-btn"
                onClick={openCreateModal}
              >
                + New
              </button>
            </div>

            {loading ? (
              <div className="dashboard-loading">
                Loading your portfolios...
              </div>
            ) : portfolios.length === 0 ? (
              <div className="dashboard-empty-state">
                <div className="dashboard-empty-icon">▧</div>

                <h3>No portfolios created yet</h3>

                <p>
                  Your professional journey starts here.
                  Create your first portfolio and showcase
                  your skills, projects and experience.
                </p>

                <button
                  type="button"
                  className="dashboard-secondary-btn"
                  onClick={openCreateModal}
                >
                  Create Your First Portfolio
                </button>
              </div>
            ) : (
              <div className="portfolio-list">
                {portfolios.map((portfolio) => (
                  <article
                    className="portfolio-card"
                    key={portfolio.id}
                  >
                    <div className="portfolio-card-content">
                      <div className="portfolio-card-title">
                        <h3>{portfolio.title}</h3>

                        <span
                          className={`portfolio-status ${
                            portfolio.is_published
                              ? 'published'
                              : 'draft'
                          }`}
                        >
                          {portfolio.is_published ? 'Published' : 'Draft'}
                        </span>
                      </div>

                      <p className="portfolio-card-bio">
                        {portfolio.bio || 'No description added yet.'}
                      </p>

                      <span className="portfolio-slug">
                        /{portfolio.slug}
                      </span>
                    </div>

                    <div className="portfolio-card-actions">
                      <button
                        type="button"
                        onClick={() => openEditModal(portfolio)}
                      >
                        Edit
                      </button>
                      <Link to={`/builder/${portfolio.id}`}>Builder</Link>

                      <Link to={`/templates?portfolio_id=${portfolio.id}`}>Template</Link>

                      <button
                        type="button"
                        className="portfolio-publish-btn"
                        onClick={() => handlePublishToggle(portfolio)}
                      >
                        {portfolio.is_published ? 'Unpublish' : 'Publish'}
                      </button>

                      <button
                        type="button"
                        className="portfolio-delete-btn"
                        onClick={() => handleDelete(portfolio)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Quick Start */}
          <div className="dashboard-panel dashboard-quick-start">
            <h2>Quick Start Guide</h2>

            <p>
              Follow these simple steps to build your
              professional online presence.
            </p>

            <div className="dashboard-quick-step">
              <span className="dashboard-step-number">1</span>
              <div>
                <h3>Choose a Template</h3>
                <p>Select a design that represents your style.</p>
              </div>
            </div>

            <div className="dashboard-quick-step">
              <span className="dashboard-step-number">2</span>
              <div>
                <h3>Add Your Information</h3>
                <p>Showcase your skills, education and projects.</p>
              </div>
            </div>

            <div className="dashboard-quick-step">
              <span className="dashboard-step-number">3</span>
              <div>
                <h3>Publish Your Portfolio</h3>
                <p>Share your professional profile with the world.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="portfolio-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            className="portfolio-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="portfolio-modal-title"
          >
            <div className="portfolio-modal-heading">
              <div>
                <h2 id="portfolio-modal-title">
                  {editingPortfolio ? 'Edit Portfolio' : 'Create Portfolio'}
                </h2>
                <p>
                  {editingPortfolio
                    ? 'Update your portfolio details.'
                    : 'Give your new portfolio a name and description.'}
                </p>
              </div>

              <button
                type="button"
                className="portfolio-modal-close"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <form onSubmit={handlePortfolioSubmit}>
              <label htmlFor="portfolio-title">Portfolio Title</label>

              <input
                id="portfolio-title"
                type="text"
                value={formData.title}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    title: event.target.value,
                  })
                }
                placeholder="e.g. My Developer Portfolio"
                maxLength={150}
                required
              />

              <label htmlFor="portfolio-bio">Description</label>

              <textarea
                id="portfolio-bio"
                value={formData.bio}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    bio: event.target.value,
                  })
                }
                placeholder="Write a short introduction about your portfolio..."
                maxLength={2000}
                rows={4}
              />

              {error && (
                <p className="portfolio-form-error" role="alert">
                  {error}
                </p>
              )}

              <div className="portfolio-modal-actions">
                <button
                  type="button"
                  className="portfolio-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="dashboard-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingPortfolio
                      ? 'Save Changes'
                      : 'Create Portfolio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
