import { render, screen } from '@testing-library/react';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('renders "No services monitored"', () => {
    render(<EmptyState />);
    expect(screen.getByText('No services monitored')).toBeInTheDocument();
  });

  it('renders "Add a service above to get started"', () => {
    render(<EmptyState />);
    expect(screen.getByText('Add a service above to get started')).toBeInTheDocument();
  });
});
