import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AddServiceModal } from './AddServiceModal';

describe('AddServiceModal', () => {
  it('renders name and url inputs', () => {
    render(<AddServiceModal onAdd={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByPlaceholderText('My API')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('https://example.com')).toBeInTheDocument();
  });

  it('auto-focuses the name input', () => {
    render(<AddServiceModal onAdd={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByPlaceholderText('My API')).toHaveFocus();
  });

  it('shows error when name is empty', async () => {
    render(<AddServiceModal onAdd={vi.fn()} onClose={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /^add service$/i }));
    expect(screen.getByText(/name is required/i)).toBeInTheDocument();
  });

  it('shows error when url is empty', async () => {
    render(<AddServiceModal onAdd={vi.fn()} onClose={vi.fn()} />);
    await userEvent.type(screen.getByPlaceholderText('My API'), 'My Service');
    await userEvent.click(screen.getByRole('button', { name: /^add service$/i }));
    expect(screen.getByText(/url is required/i)).toBeInTheDocument();
  });

  it('shows error when url is invalid', async () => {
    render(<AddServiceModal onAdd={vi.fn()} onClose={vi.fn()} />);
    await userEvent.type(screen.getByPlaceholderText('My API'), 'My Service');
    await userEvent.type(screen.getByPlaceholderText('https://example.com'), 'not-a-url');
    await userEvent.click(screen.getByRole('button', { name: /^add service$/i }));
    expect(screen.getByText(/valid url/i)).toBeInTheDocument();
  });

  it('clears error when user types in name field', async () => {
    render(<AddServiceModal onAdd={vi.fn()} onClose={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /^add service$/i }));
    expect(screen.getByText(/name is required/i)).toBeInTheDocument();
    await userEvent.type(screen.getByPlaceholderText('My API'), 'x');
    expect(screen.queryByText(/name is required/i)).not.toBeInTheDocument();
  });

  it('clears error when user types in url field', async () => {
    render(<AddServiceModal onAdd={vi.fn()} onClose={vi.fn()} />);
    await userEvent.type(screen.getByPlaceholderText('My API'), 'S');
    await userEvent.click(screen.getByRole('button', { name: /^add service$/i }));
    expect(screen.getByText(/url is required/i)).toBeInTheDocument();
    await userEvent.type(screen.getByPlaceholderText('https://example.com'), 'x');
    expect(screen.queryByText(/url is required/i)).not.toBeInTheDocument();
  });

  it('calls onAdd and onClose with valid inputs', async () => {
    const onAdd = vi.fn();
    const onClose = vi.fn();
    render(<AddServiceModal onAdd={onAdd} onClose={onClose} />);
    await userEvent.type(screen.getByPlaceholderText('My API'), 'My Service');
    await userEvent.type(screen.getByPlaceholderText('https://example.com'), 'https://example.com');
    await userEvent.click(screen.getByRole('button', { name: /^add service$/i }));
    expect(onAdd).toHaveBeenCalledWith('My Service', 'https://example.com');
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('calls onClose when cancel button is clicked', async () => {
    const onClose = vi.fn();
    render(<AddServiceModal onAdd={vi.fn()} onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('calls onClose when backdrop is clicked', async () => {
    const onClose = vi.fn();
    render(<AddServiceModal onAdd={vi.fn()} onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: /cancel/i }).closest('.modal-backdrop')!);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('does not close when clicking inside the modal', async () => {
    const onClose = vi.fn();
    render(<AddServiceModal onAdd={vi.fn()} onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: /cancel/i }).closest('.modal')!);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('calls onClose when close (✕) button is clicked', async () => {
    const onClose = vi.fn();
    render(<AddServiceModal onAdd={vi.fn()} onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: '✕' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
