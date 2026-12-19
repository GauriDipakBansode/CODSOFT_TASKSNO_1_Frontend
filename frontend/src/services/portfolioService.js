import { requestJson } from './api';

export const getPublicPortfolio = (slug) => requestJson(
  `/p/${encodeURIComponent(slug)}`,
  {},
  'Could not load this portfolio.',
);

export const getTemplates = () => requestJson('/templates', {}, 'Could not load templates.');

export const setPortfolioTemplate = (portfolioId, templateId) => requestJson(
  `/portfolios/${portfolioId}/template`,
  {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ template_id: templateId }),
  },
  'Could not select this template.',
);

const contentRequest = (path, options = {}) => requestJson(path, {
  ...options,
  headers: { ...getAuthHeaders(), ...(options.headers || {}) },
});

export const getPortfolioProjects = (id) => contentRequest(`/portfolios/${id}/projects`);
export const createProject = (id, data) => contentRequest(`/portfolios/${id}/projects`, { method: 'POST', body: JSON.stringify(data) });
export const deleteProject = (portfolioId, itemId) => contentRequest(`/portfolios/${portfolioId}/projects/${itemId}`, { method: 'DELETE' });
export const getPortfolioSkills = (id) => contentRequest(`/portfolios/${id}/skills`);
export const createSkill = (id, data) => contentRequest(`/portfolios/${id}/skills`, { method: 'POST', body: JSON.stringify(data) });
export const deleteSkill = (portfolioId, itemId) => contentRequest(`/portfolios/${portfolioId}/skills/${itemId}`, { method: 'DELETE' });
export const getPortfolioExperiences = (id) => contentRequest(`/portfolios/${id}/experiences`);
export const createExperience = (id, data) => contentRequest(`/portfolios/${id}/experiences`, { method: 'POST', body: JSON.stringify(data) });
export const deleteExperience = (portfolioId, itemId) => contentRequest(`/portfolios/${portfolioId}/experiences/${itemId}`, { method: 'DELETE' });
export const getPortfolioEducation = (id) => contentRequest(`/portfolios/${id}/education`);
export const createEducation = (id, data) => contentRequest(`/portfolios/${id}/education`, { method: 'POST', body: JSON.stringify(data) });
export const deleteEducation = (portfolioId, itemId) => contentRequest(`/portfolios/${portfolioId}/education/${itemId}`, { method: 'DELETE' });
export const getPortfolioSocialLinks = (id) => contentRequest(`/portfolios/${id}/social-links`);
export const createSocialLink = (id, data) => contentRequest(`/portfolios/${id}/social-links`, { method: 'POST', body: JSON.stringify(data) });
export const deleteSocialLink = (portfolioId, itemId) => contentRequest(`/portfolios/${portfolioId}/social-links/${itemId}`, { method: 'DELETE' });

const getAuthHeaders = () => {
  const token = sessionStorage.getItem('access_token');
  if (!token) throw new Error('Your session has expired. Please log in again.');
  return { Authorization: `Bearer ${token}` };
};

export const getMyPortfolios = () => requestJson('/portfolios', {
  headers: getAuthHeaders(),
}, 'Could not load portfolios.');

export const getPortfolio = (portfolioId) => requestJson(
  `/portfolios/${portfolioId}`,
  { headers: getAuthHeaders() },
  'Could not load portfolio.',
);

export const createPortfolio = (portfolioData) => requestJson('/portfolios', {
  method: 'POST',
  headers: getAuthHeaders(),
  body: JSON.stringify(portfolioData),
}, 'Could not create portfolio.');

export const updatePortfolio = (portfolioId, portfolioData) => requestJson(
  `/portfolios/${portfolioId}`,
  { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify(portfolioData) },
  'Could not update portfolio.',
);

export const updatePortfolioPublishStatus = (portfolioId, isPublished) => requestJson(
  `/portfolios/${portfolioId}/publish`,
  { method: 'PATCH', headers: getAuthHeaders(), body: JSON.stringify({ is_published: isPublished }) },
  'Could not update publish status.',
);

export const deletePortfolio = (portfolioId) => requestJson(
  `/portfolios/${portfolioId}`,
  { method: 'DELETE', headers: getAuthHeaders() },
  'Could not delete portfolio.',
);
