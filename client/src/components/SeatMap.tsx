import { FormEvent, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { API_URL, api } from '../services/api';

type Seat = { seatNumber: string; status: 'available' | 'held' | 'booked'; userId?: string; price: number };
type Props = { showtimeId: string; rows?: number; columns?: number; userId: string; basePrice?: number; onBooked?: () => void };

export function SeatMap({ showtimeId, rows = 8, columns = 10, userId, basePrice = 1500, onBooked }: Props) {
  const [seats, setSeats] = useState<Record<string, Seat>>({});
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [paymentDetails, setPaymentDetails] = useState({ name: '', number: '', expiry: '', cvv: '' });
  const [paying, setPaying] = useState(false);
  const socket = useMemo(() => io(API_URL.replace('/api', '')), []);

  useEffect(() => {
    setLoading(true);
    api.get(`/bookings/${showtimeId}`).then(r => {
      const map: Record<string, Seat> = {};
      r.data.forEach((s: Seat) => { map[s.seatNumber] = s; });
      setSeats(map);
    }).catch(err => {
      console.error(err);
      setErrorMsg('Failed to load seat layout.');
    }).finally(() => setLoading(false));

    socket.emit('showtime:join', showtimeId);

    const updateSeat = (seat: Seat) => setSeats(prev => ({ ...prev, [seat.seatNumber]: seat }));
    
    socket.on('seat:update', updateSeat);
    socket.on('seat:booked', updateSeat);
    socket.on('seat:released', () => {
      api.get(`/bookings/${showtimeId}`).then(r => {
        const map: Record<string, Seat> = {};
        r.data.forEach((s: Seat) => { map[s.seatNumber] = s; });
        setSeats(map);
      });
    });

    return () => {
      socket.emit('showtime:leave', showtimeId);
      socket.disconnect();
    };
  }, [showtimeId, socket]);

  function getSeatTier(rowChar: string): 'vip' | 'premium' | 'standard' {
    const rowIdx = rowChar.charCodeAt(0) - 65;
    if (rowIdx < 2) return 'vip';       // Rows A-B (VIP)
    if (rowIdx < 5) return 'premium';   // Rows C-E (Premium)
    return 'standard';                   // Rows F-H (Standard)
  }

  function getSeatPrice(rowChar: string): number {
    const tier = getSeatTier(rowChar);
    if (tier === 'vip') return Math.round(basePrice * 1.6);
    if (tier === 'premium') return Math.round(basePrice * 1.25);
    return basePrice;
  }

  function belongsToCurrentUser(seat?: Seat) {
    return Boolean(seat?.userId && String(seat.userId) === String(userId));
  }

  async function toggleSeat(seatNumber: string, rowChar: string) {
    setErrorMsg(null);
    setSuccessMsg(null);
    const current = seats[seatNumber];
    
    // Cannot select booked seats or held seats by another user
    if (current?.status === 'booked' || (current?.status === 'held' && !belongsToCurrentUser(current))) return;

    if (current?.status === 'held' && belongsToCurrentUser(current)) {
      try {
        const { data } = await api.post(`/bookings/${showtimeId}/release`, { seatNumber });
        socket.emit('seat:released', { showtimeId, seatNumber });
        setSeats(prev => ({ ...prev, [seatNumber]: data }));
      } catch (err: any) {
        setErrorMsg(err.response?.data?.message || 'Could not remove this seat.');
      }
      return;
    }

    const tier = getSeatTier(rowChar);

    try {
      const { data } = await api.post(`/bookings/${showtimeId}/hold`, { seatNumber, seatType: tier });
      socket.emit('seat:hold', { showtimeId, seatNumber, userId, seatType: tier });
      setSeats(prev => ({ ...prev, [seatNumber]: data }));
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Seat is currently unavailable.');
    }
  }

  async function confirmAllSelected(): Promise<boolean> {
    setErrorMsg(null);
    setSuccessMsg(null);
    const myHeld = Object.values(seats).filter(s => s.status === 'held' && belongsToCurrentUser(s));
    if (myHeld.length === 0) {
      setErrorMsg('Your seat hold has expired. Please select your seats again.');
      return false;
    }

    try {
      for (const seat of myHeld) {
        await api.post(`/bookings/${showtimeId}/confirm`, { seatNumber: seat.seatNumber });
        socket.emit('seat:booked', { showtimeId, seatNumber: seat.seatNumber, userId });
      }
      setSuccessMsg(`Successfully booked ${myHeld.length} seat(s)! Enjoy your movie.`);
      onBooked?.();
      return true;
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Confirmation failed. Your seats are still held. Please try again.');
      return false;
    }
  }

  async function submitPayment(event: FormEvent) {
    event.preventDefault();
    setPaying(true);
    const confirmed = await confirmAllSelected();
    setPaying(false);
    if (confirmed) setPaymentOpen(false);
  }

  const selectedSeats = Object.values(seats).filter(s => s.status === 'held' && belongsToCurrentUser(s));
  const totalPrice = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  if (loading) return <div className="empty-state">Loading seating layout...</div>;

  return (
    <div className="seat-booking-panel">
      {errorMsg && <div className="seat-alert seat-alert-error">⚠️ {errorMsg}</div>}
      {successMsg && <div className="seat-alert seat-alert-success">🎉 {successMsg}</div>}

      {/* Seat Tiers Header */}
      <div className="tier-legend">
        <div className="tier-badge tier-vip">
          <span className="dot dot-vip" />
          <span>VIP (Rows A-B) — Rs. {Math.round(basePrice * 1.6)}</span>
        </div>
        <div className="tier-badge tier-premium">
          <span className="dot dot-premium" />
          <span>Premium (Rows C-E) — Rs. {Math.round(basePrice * 1.25)}</span>
        </div>
        <div className="tier-badge tier-standard">
          <span className="dot dot-standard" />
          <span>Standard (Rows F-H) — Rs. {basePrice}</span>
        </div>
      </div>

      {/* Real-time Status Legend */}
      <div className="legend">
        <span><i className="available" /> Available</span>
        <span><i className="held" /> Held (Temporary)</span>
        <span><i className="booked" /> Booked</span>
        <span><i className="selected" /> Selected by You</span>
      </div>

      {/* Screen Backdrop */}
      <div className="screen-container">
        <div className="screen">SCREEN THIS WAY</div>
        <div className="screen-glow" />
      </div>

      {/* Seating Grid */}
      <div className="seat-grid" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {Array.from({ length: rows * columns }, (_, i) => {
          const rowChar = String.fromCharCode(65 + Math.floor(i / columns));
          const colNum = (i % columns) + 1;
          const id = `${rowChar}${colNum}`;
          const seat = seats[id];
          const status = seat?.status || 'available';
          const isSelected = status === 'held' && belongsToCurrentUser(seat);
          const tier = getSeatTier(rowChar);
          const price = seat?.price || getSeatPrice(rowChar);

          return (
            <button
              key={id}
              aria-label={id}
              title={`${id} (${tier.toUpperCase()}) — Rs. ${price}`}
              className={`seat seat-${tier} ${status} ${isSelected ? 'selected' : ''}`}
              disabled={status === 'booked' || (status === 'held' && !belongsToCurrentUser(seat))}
              onClick={() => toggleSeat(id, rowChar)}
            >
              <span className="seat-id">{id}</span>
            </button>
          );
        })}
      </div>

      {/* Summary & Checkout Bar */}
      {selectedSeats.length > 0 ? (
        <aside className="seat-summary">
          <div className="summary-details">
            <div>
              <span>Selected Seats ({selectedSeats.length})</span>
              <strong>{selectedSeats.map(s => s.seatNumber).join(', ')}</strong>
            </div>
            <div>
              <span>Total Price</span>
              <strong>Rs. {totalPrice.toLocaleString()}</strong>
            </div>
          </div>
          <button className="button button-checkout" onClick={() => setPaymentOpen(true)}>
            Confirm & Pay Rs. {totalPrice.toLocaleString()} ➔
          </button>
        </aside>
      ) : (
        <div className="seat-instruction">
          <p>💡 Click an available seat to select it. Click your selected seat again to remove it. Held seats update in real-time for every connected client.</p>
        </div>
      )}
      {paymentOpen && <div className="payment-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setPaymentOpen(false); }}><form className="payment-modal" onSubmit={submitPayment}><div className="payment-modal-header"><div><p className="eyebrow">SECURE CHECKOUT</p><h2>Complete your booking</h2></div><button type="button" className="modal-close" aria-label="Close payment" onClick={() => setPaymentOpen(false)}>×</button></div><div className="payment-total"><span>Total to pay</span><strong>Rs. {totalPrice.toLocaleString()}</strong></div><div className="payment-methods"><button type="button" className={paymentMethod === 'card' ? 'payment-method active' : 'payment-method'} onClick={() => setPaymentMethod('card')}>Card</button><button type="button" className={paymentMethod === 'cash' ? 'payment-method active' : 'payment-method'} onClick={() => setPaymentMethod('cash')}>Pay at cinema</button></div>{paymentMethod === 'card' ? <><label htmlFor="card-name">Name on card</label><input id="card-name" required placeholder="Your full name" value={paymentDetails.name} onChange={event => setPaymentDetails({ ...paymentDetails, name: event.target.value })}/><label htmlFor="card-number">Card number</label><input id="card-number" required inputMode="numeric" pattern="[0-9 ]{12,19}" placeholder="1234 5678 9012 3456" value={paymentDetails.number} onChange={event => setPaymentDetails({ ...paymentDetails, number: event.target.value })}/><div className="payment-fields"><div><label htmlFor="card-expiry">Expiry</label><input id="card-expiry" required placeholder="MM/YY" pattern="[0-9]{2}/[0-9]{2}" value={paymentDetails.expiry} onChange={event => setPaymentDetails({ ...paymentDetails, expiry: event.target.value })}/></div><div><label htmlFor="card-cvv">CVV</label><input id="card-cvv" required inputMode="numeric" pattern="[0-9]{3,4}" placeholder="123" value={paymentDetails.cvv} onChange={event => setPaymentDetails({ ...paymentDetails, cvv: event.target.value })}/></div></div></> : <p className="payment-note">Reserve your seats now and pay at the cinema counter before the show.</p>}<button className="button payment-submit" disabled={paying}>{paying ? 'Confirming booking...' : `Pay Rs. ${totalPrice.toLocaleString()}`}</button></form></div>}
    </div>
  );
}
