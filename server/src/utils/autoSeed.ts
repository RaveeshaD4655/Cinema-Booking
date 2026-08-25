import bcrypt from 'bcrypt';
import { User } from '../models/User';
import { Movie } from '../models/Movie';
import { Screen } from '../models/Screen';
import { Showtime } from '../models/Showtime';
import { Booking } from '../models/Booking';

export async function autoSeedDatabase() {
  try {
    const movieCount = await Movie.countDocuments();
    if (movieCount > 0) return; // Already seeded

    console.log('🌱 Empty database detected. Seeding demo cinema data...');

    // 1. Users
    const adminPasswordHash = await bcrypt.hash('Admin123!', 12);
    const userPasswordHash = await bcrypt.hash('User123!', 12);

    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@cinema.com',
      passwordHash: adminPasswordHash,
      role: 'admin'
    });

    const demoUser = await User.create({
      name: 'John Customer',
      email: 'user@cinema.com',
      passwordHash: userPasswordHash,
      role: 'customer'
    });

    // Also seed default fallback admin
    await User.create({
      name: 'Default Admin',
      email: 'admin@example.com',
      passwordHash: adminPasswordHash,
      role: 'admin'
    });

    // 2. Screens
    const screen1 = await Screen.create({ name: 'Grand IMAX Hall 1', rows: 8, columns: 10, capacity: 80 });
    const screen2 = await Screen.create({ name: 'Dolby Atmos Hall 2', rows: 6, columns: 8, capacity: 48 });
    const screen3 = await Screen.create({ name: 'VIP Gold Lounge 3', rows: 5, columns: 6, capacity: 30 });

    // 3. Movies
    const m1 = await Movie.create({
      title: 'Dune: Part Two',
      genre: 'Sci-Fi',
      duration: 166,
      ageRating: '12A',
      description: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.',
      posterUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800&q=80',
      releaseDate: new Date()
    });

    const m2 = await Movie.create({
      title: 'Oppenheimer',
      genre: 'Drama',
      duration: 180,
      ageRating: '15',
      description: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.',
      posterUrl: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=800&q=80',
      releaseDate: new Date()
    });

    const m3 = await Movie.create({
      title: 'Cyberpunk: Neon City',
      genre: 'Sci-Fi',
      duration: 142,
      ageRating: '15',
      description: 'In a glowing futuristic metropolis, a rogue hacker uncovers a conspiracy that threatens to reset human memory.',
      posterUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&q=80',
      releaseDate: new Date()
    });

    const m4 = await Movie.create({
      title: 'Interstellar: Beyond',
      genre: 'Sci-Fi',
      duration: 169,
      ageRating: '12A',
      description: 'When Earth becomes uninhabitable, a brave crew of astronauts ventures through a wormhole in search of a new home.',
      posterUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=800&q=80',
      releaseDate: new Date()
    });

    const m5 = await Movie.create({
      title: 'The Midnight Mystery',
      genre: 'Thriller',
      duration: 118,
      ageRating: '15',
      description: 'A quiet coastal town is rocked by a series of enigmatic events occurring strictly after the clock strikes twelve.',
      posterUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&q=80',
      releaseDate: new Date()
    });

    const m6 = await Movie.create({
      title: 'Arena of Gladiators',
      genre: 'Action',
      duration: 150,
      ageRating: '15',
      description: 'A legendary warrior steps into the colossal arena once again to fight for honor, freedom, and the empire.',
      posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&q=80',
      releaseDate: new Date(Date.now() + 86400000 * 7) // Coming soon in 7 days
    });

    // 4. Showtimes (Today and Tomorrow)
    const now = new Date();
    const today14 = new Date(now); today14.setHours(14, 30, 0, 0);
    const today18 = new Date(now); today18.setHours(18, 0, 0, 0);
    const today21 = new Date(now); today21.setHours(21, 15, 0, 0);

    const tomorrow15 = new Date(now.getTime() + 86400000); tomorrow15.setHours(15, 0, 0, 0);
    const tomorrow19 = new Date(now.getTime() + 86400000); tomorrow19.setHours(19, 30, 0, 0);

    const show1 = await Showtime.create({ movieId: m1._id, screenId: screen1._id, startTime: today18, price: 1500 });
    const show2 = await Showtime.create({ movieId: m1._id, screenId: screen2._id, startTime: today21, price: 1800 });
    const show3 = await Showtime.create({ movieId: m2._id, screenId: screen1._id, startTime: today14, price: 1500 });
    const show4 = await Showtime.create({ movieId: m2._id, screenId: screen3._id, startTime: tomorrow19, price: 2500 });
    const show5 = await Showtime.create({ movieId: m3._id, screenId: screen2._id, startTime: today18, price: 1600 });
    const show6 = await Showtime.create({ movieId: m4._id, screenId: screen1._id, startTime: tomorrow15, price: 1500 });

    // 5. Pre-book some seats to show real live map state
    await Booking.create({ showtimeId: show1._id, seatNumber: 'C4', status: 'booked', userId: demoUser._id, price: 1500, bookedAt: new Date() });
    await Booking.create({ showtimeId: show1._id, seatNumber: 'C5', status: 'booked', userId: demoUser._id, price: 1500, bookedAt: new Date() });
    await Booking.create({ showtimeId: show1._id, seatNumber: 'A1', status: 'booked', userId: admin._id, price: 2400, bookedAt: new Date() });

    console.log('✅ Cinema database auto-seeded successfully!');
    console.log('  ➜ Admin Account: admin@cinema.com / Admin123!');
    console.log('  ➜ User Account:  user@cinema.com  / User123!');
  } catch (err) {
    console.error('Error auto-seeding database:', err);
  }
}
