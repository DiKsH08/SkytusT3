import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  localStorage.clear();
});

test('renders one todo app', () => {
  render(<App />);

  expect(screen.getByRole('heading', { name: /plan today with clarity/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /tasks/i })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: /vanilla todo app/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: /react todo app/i })).not.toBeInTheDocument();
});

test('prevents empty submissions and shows an error', () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: 'Add' }));

  expect(screen.getByText('Please enter a task before adding it.')).toBeInTheDocument();
});

test('adds, toggles, filters, edits, deletes, and clears todos', () => {
  render(<App />);

  fireEvent.change(screen.getByLabelText('New task'), {
    target: { value: 'Review focused todo app' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Add' }));

  expect(screen.getByText('Review focused todo app')).toBeInTheDocument();

  fireEvent.click(
    screen.getByRole('button', { name: 'Mark Review focused todo app as completed' })
  );
  fireEvent.click(screen.getByRole('button', { name: 'completed 1' }));

  expect(screen.getByText('Review focused todo app')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
  fireEvent.change(screen.getByLabelText('Edit Review focused todo app'), {
    target: { value: 'Review one todo app' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));

  expect(screen.getByText('Review one todo app')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'all 1' }));
  fireEvent.click(screen.getByRole('button', { name: 'Clear done' }));

  expect(screen.queryByText('Review one todo app')).not.toBeInTheDocument();
});
