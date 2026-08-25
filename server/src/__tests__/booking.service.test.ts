import { calculatePrice } from '../services/seatTypes';

describe('booking business logic', () => {
  test('calculates standard price', () => expect(calculatePrice(100, 'standard')).toBe(100));
  test('calculates premium price using polymorphism', () => expect(calculatePrice(100, 'premium')).toBe(125));
  test('calculates VIP price using polymorphism', () => expect(calculatePrice(100, 'vip')).toBe(160));
});
