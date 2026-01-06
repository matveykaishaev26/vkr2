import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { db } from './db.module';
import * as dotenv from 'dotenv';

dotenv.config();

async function runMigrations() {
  console.log('Running migrations...');
  
  try {
    await migrate(db, { migrationsFolder: './drizzle' });
    console.log('Migrations completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  }
}

runMigrations();
