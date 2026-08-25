// Polymorphism example: each seat type implements the same pricing contract.
export abstract class SeatType {
  constructor(protected basePrice: number) {}
  abstract multiplier(): number;
  price(): number {
    return this.basePrice * this.multiplier();
  }
}

export class StandardSeat extends SeatType {
  multiplier() { return 1; }
}

export class PremiumSeat extends SeatType {
  multiplier() { return 1.25; }
}

export class VIPSeat extends SeatType {
  multiplier() { return 1.6; }
}

export function calculatePrice(basePrice: number, type: 'standard' | 'premium' | 'vip') {
  const seats: Record<string, SeatType> = {
    standard: new StandardSeat(basePrice),
    premium: new PremiumSeat(basePrice),
    vip: new VIPSeat(basePrice)
  };
  return seats[type].price();
}
