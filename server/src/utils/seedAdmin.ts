import 'dotenv/config';
import bcrypt from 'bcrypt';
import { connectDB, disconnectDB } from '../config/db';
import { User } from '../models/User';

async function main() {
  await connectDB();
  const email = process.env.ADMIN_EMAIL || 'admin@example.com';
  const password = process.env.ADMIN_PASSWORD || 'Admin123!';
  const passwordHash = await bcrypt.hash(password, 12);
  await User.findOneAndUpdate({ email }, { name: 'System Admin', email, passwordHash, role: 'admin' }, { upsert: true, new: true });
  console.log(`Admin created/updated: ${email}`);
  await disconnectDB();
}
main().catch(err => { console.error(err); process.exit(1); });
