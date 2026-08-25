import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import App from '../App';

jest.mock('../services/api', () => ({
 api: { get: jest.fn(() => Promise.resolve({ data: [] })) },
}));

test('renders cinema booking navigation', () => {
 localStorage.clear();
 render(<MemoryRouter><AuthProvider><App/></AuthProvider></MemoryRouter>);
 expect(screen.getByText('CURTAIN.')).toBeInTheDocument();
});
