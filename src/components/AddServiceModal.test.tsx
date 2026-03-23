import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AddServiceForm } from './AddServiceForm';

describe('AddServiceForm', () => {
  it('renders name and url inputs', () => {
    render(<AddServiceForm onAdd={vi.fn()} />);
    expect(screen.getByPlaceholderText('Service name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Health endpoint URL')).toBeInTheDocument();
  });

  it('renders the Add Service button', () => {
    render(<AddServiceForm onAdd={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Add Service' })).toBeInTheDocument();
  });

  it('shows error when name is empty', async () => {
    render(<AddServiceForm onAdd={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Add Service' }));
    expect(screen.getByText('Name is required')).toBeInTheDocument();
  });

  it('shows error when url is empty', async () => {
    render(<AddServiceForm onAdd={vi.fn()} />);
    await userEvent.type(screen.getByPlaceholderText('Service name'), 'My Service');
    await userEvent.click(screen.getByRole('button', { name: 'Add Service' }));
    expect(screen.getByText('URL is required')).toBeInTheDocument();
  });

  it('shows error when url does not start with http:// or https://', async () => {
    render(<AddServiceForm onAdd={vi.fn()} />);
    await userEvent.type(screen.getByPlaceholderText('Service name'), 'My Service');
    await userEvent.type(screen.getByPlaceholderText('Health endpoint URL'), 'not-a-url');
    await userEvent.click(screen.getByRole('button', { name: 'Add Service' }));
    expect(screen.getByText('Must be a valid URL')).toBeInTheDocument();
  });

  it('clears name error when user starts typing in name field', async () => {
    render(<AddServiceForm onAdd={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Add Service' }));
    expect(screen.getByText('Name is required')).toBeInTheDocument();
    await userEvent.type(screen.getByPlaceholderText('Service name'), 'x');
    expect(screen.queryByText('Name is required')).not.toBeInTheDocument();
  });

  it('clears url error when user starts typing in url field', async () => {
    render(<AddServiceForm onAdd={vi.fn()} />);
    await userEvent.type(screen.getByPlaceholderText('Service name'), 'My Service');
    await userEvent.click(screen.getByRole('button', { name: 'Add Service' }));
    expect(screen.getByText('URL is required')).toBeInTheDocument();
    await userEvent.type(screen.getByPlaceholderText('Health endpoint URL'), 'x');
    expect(screen.queryByText('URL is required')).not.toBeInTheDocument();
  });

  it('calls onAdd with name and url and clears fields on valid submit', async () => {
    const onAdd = vi.fn();
    render(<AddServiceForm onAdd={onAdd} />);
    await userEvent.type(screen.getByPlaceholderText('Service name'), 'My Service');
    await userEvent.type(screen.getByPlaceholderText('Health endpoint URL'), 'https://example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Add Service' }));
    expect(onAdd).toHaveBeenCalledWith('My Service', 'https://example.com');
    expect(screen.getByPlaceholderText('Service name')).toHaveValue('');
    expect(screen.getByPlaceholderText('Health endpoint URL')).toHaveValue('');
  });

  it('accepts http:// urls', async () => {
    const onAdd = vi.fn();
    render(<AddServiceForm onAdd={onAdd} />);
    await userEvent.type(screen.getByPlaceholderText('Service name'), 'My Service');
    await userEvent.type(screen.getByPlaceholderText('Health endpoint URL'), 'http://example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Add Service' }));
    expect(onAdd).toHaveBeenCalledWith('My Service', 'http://example.com');
  });

  it('shows both errors when both fields are empty', async () => {
    render(<AddServiceForm onAdd={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Add Service' }));
    expect(screen.getByText('Name is required')).toBeInTheDocument();
    expect(screen.getByText('URL is required')).toBeInTheDocument();
  });
});
