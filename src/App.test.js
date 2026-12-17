import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({ ok: true, json: () => Promise.resolve({ status: 'ok' }) })
  );
});

test('renders the landing page headline', async () => {
  render(<App />);
  expect(screen.getByText(/your ai chat agent/i)).toBeInTheDocument();
  expect(await screen.findByText(/server online/i)).toBeInTheDocument();
});
