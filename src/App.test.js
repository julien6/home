import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

beforeEach(() => { window.location.hash = '#/'; });

test('navigates to the complete publication list', async () => {
  render(<App />);
  expect(screen.queryByText('Following Leads in Budgeted Multi-Agent Investigation')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('link', { name: 'Publications' }));
  expect(await screen.findByText('Following Leads in Budgeted Multi-Agent Investigation')).toBeInTheDocument();
  expect(screen.getByText(/Do Learning Agents Follow the Rules We Write/)).toBeInTheDocument();
  expect(screen.getAllByText(/Accepted · Full paper/)).toHaveLength(2);
  expect(screen.getByText(/Towards a Multi-Agent Simulation/)).toBeInTheDocument();
  expect(screen.getByText('Toward Automated Operational Assist in Satellite Fleet Management via Organizational MARL')).toBeInTheDocument();
  expect(screen.getByText('GAMAX: Compiling GAML Models to JAX for Faster Simulations')).toBeInTheDocument();
});

test('navigates between separate academic pages', async () => {
  render(<App />);
  for (const name of ['IRIT', 'Université Toulouse Capitole', 'Thales', 'SnT, University of Luxembourg']) {
    expect(screen.getByRole('img', { name })).toBeInTheDocument();
  }
  fireEvent.click(screen.getByRole('link', { name: 'Teaching' }));
  expect(await screen.findByRole('heading', { name: 'Teaching' })).toBeInTheDocument();
  expect(screen.getByText('Operating systems — 3AMIN333')).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Supervision' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('link', { name: 'Projects' }));
  expect(await screen.findByRole('heading', { name: 'Projects' })).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: /view repository/i })).toHaveLength(3);
});

test('opens a page directly from a bookmarked URL', async () => {
  window.location.hash = '#/supervision';
  render(<App />);
  expect(await screen.findByRole('heading', { name: 'Supervision' })).toBeInTheDocument();
});

test('sorts publication rows using each column header', async () => {
  window.location.hash = '#/publications';
  render(<App />);
  const year = screen.getByRole('columnheader', { name: /year/i });
  expect(year).toHaveAttribute('aria-sort', 'descending');
  fireEvent.click(screen.getByRole('button', { name: /^year/i }));
  expect(year).toHaveAttribute('aria-sort', 'ascending');
  expect(screen.getAllByRole('row')[1]).toHaveTextContent('2023');
  fireEvent.click(screen.getByRole('button', { name: /^type/i }));
  expect(screen.getByRole('columnheader', { name: /type/i })).toHaveAttribute('aria-sort', 'ascending');
  expect(screen.getAllByRole('row')[1]).toHaveTextContent('International Conference');
  fireEvent.click(screen.getByRole('button', { name: /^publication/i }));
  expect(screen.getByRole('columnheader', { name: /publication/i })).toHaveAttribute('aria-sort', 'ascending');
});

test('supervision links lead to project or clearly labelled related resources', () => {
  window.location.hash = '#/supervision';
  render(<App />);
  expect(screen.getByRole('link', { name: /MARIO — Master’s research project/ })).toHaveAttribute('href', 'https://github.com/alkalain/MARIO');
  expect(screen.getByRole('link', { name: /FLOMAS — doctoral research/ })).toHaveAttribute('href', expect.stringContaining('miai-cluster.univ-grenoble-alpes.fr'));
  expect(screen.getByRole('link', { name: /About the AI4ENV programme/ })).toHaveAttribute('href', expect.stringContaining('aniti.univ-toulouse.fr'));
  expect(screen.getByRole('link', { name: /Related research interests/ })).toHaveAttribute('href', '#/research');
  expect(screen.getByRole('link', { name: /Related research: PhD thesis/ })).toHaveAttribute('href', 'manuscript.pdf');
});
