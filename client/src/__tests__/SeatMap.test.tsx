import { render, screen } from '@testing-library/react';
import { SeatMap } from '../components/SeatMap';

jest.mock('socket.io-client', () => ({ io: () => ({ emit: jest.fn(), on: jest.fn(), disconnect: jest.fn() }) }));
jest.mock('../services/api', () => ({ API_URL: 'http://localhost:5000/api', api: { get: () => Promise.resolve({ data: [] }), post: jest.fn() } }));

test('renders seat map with seat labels', async () => {
 render(<SeatMap showtimeId="show1" userId="u1" rows={2} columns={3}/>);
 expect(await screen.findByRole('button', { name: 'A1' })).toBeInTheDocument();
 expect(screen.getByRole('button', { name: 'B3' })).toBeInTheDocument();
});
