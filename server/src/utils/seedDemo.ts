import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db';
import { Movie } from '../models/Movie';
import { Screen } from '../models/Screen';
import { Showtime } from '../models/Showtime';

const movieData = [
  { title: 'The Last Light', genre: 'Drama', duration: 124, description: 'A quiet lighthouse keeper faces one final night that changes everything.', ageRating: '12A' },
  { title: 'Neon Horizon', genre: 'Sci-Fi', duration: 108, description: 'Two strangers race across a glowing future city to find a way home.', ageRating: '15' },
  { title: 'The Sunday Club', genre: 'Comedy', duration: 96, description: 'An unlikely group of friends discovers that the best plans are never planned.', ageRating: 'PG' },
  { title: 'After Midnight', genre: 'Thriller', duration: 116, description: 'When the city sleeps, a hidden story begins to unfold.', ageRating: '15' },
  { title: 'Paper Moons', genre: 'Romance', duration: 104, description: 'A handwritten letter starts a journey neither of them expected.', ageRating: '12A', releaseDate: new Date(Date.now() + 14 * 86400000) },
  { title: 'Wild Signal', genre: 'Adventure', duration: 132, description: 'A remote transmission leads three friends beyond the edge of the map.', ageRating: 'PG', releaseDate: new Date(Date.now() + 28 * 86400000) }
];

async function main() {
  await connectDB();
  const screen = await Screen.findOneAndUpdate({ name: 'Main Auditorium' }, { name: 'Main Auditorium', rows: 5, columns: 8, capacity: 40 }, { upsert: true, new: true });
  const movies = [];
  for (const data of movieData) movies.push(await Movie.findOneAndUpdate({ title: data.title }, data, { upsert: true, new: true, setDefaultsOnInsert: true }));
  const firstShowtime = new Date(); firstShowtime.setDate(firstShowtime.getDate() + 1); firstShowtime.setHours(19, 30, 0, 0);
  for (let index = 0; index < 4; index++) {
    const startTime = new Date(firstShowtime); startTime.setDate(startTime.getDate() + index);
    await Showtime.findOneAndUpdate({ movieId: movies[index]._id, screenId: screen._id }, { movieId: movies[index]._id, screenId: screen._id, startTime, price: 850 + index * 100 }, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
  console.log(`Demo catalogue ready: ${movies.length} movies and ${movies.length} showtimes`);
  await disconnectDB();
}
main().catch(error => { console.error(error); process.exit(1); });
