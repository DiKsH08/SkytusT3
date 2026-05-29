import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  localStorage.clear();
});

test('renders both todo app implementations', () => {
  render(<App />);

  expect(screen.getByRole('heading', { name: /vanilla js and react js/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /react todo app/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /vanilla todo app/i })).toBeInTheDocument();
});

test('react todo app adds, toggles, filters, edits, and deletes a todo', () => {
  render(<App />);

  const reactBoard = screen.getByRole('heading', { name: /react todo app/i }).closest('section');

  fireEvent.change(within(reactBoard).getByLabelText('New React task'), {
    target: { value: 'Review React hooks' },
  });
  fireEvent.click(within(reactBoard).getByRole('button', { name: 'Add' }));

  expect(within(reactBoard).getByText('Review React hooks')).toBeInTheDocument();

  fireEvent.click(
    within(reactBoard).getByRole('button', { name: 'Mark Review React hooks as completed' })
  );
  fireEvent.click(within(reactBoard).getByRole('button', { name: 'completed 1' }));

  expect(within(reactBoard).getByText('Review React hooks')).toBeInTheDocument();

  fireEvent.click(within(reactBoard).getByRole('button', { name: 'Edit' }));
  fireEvent.change(within(reactBoard).getByLabelText('Edit Review React hooks'), {
    target: { value: 'Review React hooks again' },
  });
  fireEvent.click(within(reactBoard).getByRole('button', { name: 'Save' }));

  expect(within(reactBoard).getByText('Review React hooks again')).toBeInTheDocument();

  fireEvent.click(within(reactBoard).getByRole('button', { name: 'Delete' }));

  expect(within(reactBoard).queryByText('Review React hooks again')).not.toBeInTheDocument();
});

test('vanilla todo app adds and toggles a todo', () => {
  render(<App />);

  const vanillaBoard = screen.getByRole('heading', { name: /vanilla todo app/i }).closest('section');

  fireEvent.change(within(vanillaBoard).getByLabelText('New Vanilla task'), {
    target: { value: 'Practice DOM events' },
  });
  fireEvent.click(within(vanillaBoard).getByRole('button', { name: 'Add' }));

  expect(within(vanillaBoard).getByText('Practice DOM events')).toBeInTheDocument();

  fireEvent.click(
    within(vanillaBoard).getByRole('button', { name: 'Mark Practice DOM events as completed' })
  );
  fireEvent.click(within(vanillaBoard).getByRole('button', { name: 'completed 1' }));

  expect(within(vanillaBoard).getByText('Practice DOM events')).toBeInTheDocument();
});
