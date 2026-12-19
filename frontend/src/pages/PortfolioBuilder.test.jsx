import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const service = vi.hoisted(() => ({
  getPortfolio: vi.fn(),
  getPortfolioProjects: vi.fn(),
  getPortfolioSkills: vi.fn(),
  getPortfolioExperiences: vi.fn(),
  getPortfolioEducation: vi.fn(),
  getPortfolioSocialLinks: vi.fn(),
  getTemplates: vi.fn(),
  createEducation: vi.fn(),
  setPortfolioTemplate: vi.fn(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { full_name: 'Ada Lovelace' } }),
}));

vi.mock('../services/portfolioService', () => service);

import PortfolioBuilder from './PortfolioBuilder';

function renderBuilder() {
  return render(
    <MemoryRouter initialEntries={['/builder/5']}>
      <Routes>
        <Route path="/builder/:portfolioId" element={<PortfolioBuilder />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Portfolio builder', () => {
  beforeEach(() => {
    service.getPortfolio.mockResolvedValue({
      id: 5,
      title: 'Ada Portfolio',
      tagline: 'Computing pioneer',
      bio: 'I build useful programs.',
      slug: 'ada-portfolio',
      is_published: false,
      template_id: 1,
    });
    service.getPortfolioProjects.mockResolvedValue([]);
    service.getPortfolioSkills.mockResolvedValue([]);
    service.getPortfolioExperiences.mockResolvedValue([]);
    service.getPortfolioEducation.mockResolvedValue([]);
    service.getPortfolioSocialLinks.mockResolvedValue([]);
    service.getTemplates.mockResolvedValue([
      { id: 1, name: 'Modern Developer', slug: 'modern-developer', configuration: '{"accent":"#6554d9"}' },
    ]);
    service.createEducation.mockResolvedValue({
      id: 9,
      institution: 'State College',
      degree: 'BSc',
      field_of_study: null,
    });
  });

  it('shows the saved introduction and adds education', async () => {
    renderBuilder();
    expect(await screen.findByDisplayValue('Ada Portfolio')).toBeInTheDocument();
    expect(screen.getByLabelText('Live preview')).toHaveTextContent('Computing pioneer');
    expect(screen.getByRole('button', { name: 'Modern Developer' })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('School or college'), { target: { value: 'State College' } });
    fireEvent.change(screen.getByLabelText('Degree'), { target: { value: 'BSc' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add education' }));

    expect(await screen.findAllByText('State College')).toHaveLength(2);
    expect(service.createEducation).toHaveBeenCalledWith('5', {
      institution: 'State College',
      degree: 'BSc',
      field_of_study: null,
    });
  });
});
