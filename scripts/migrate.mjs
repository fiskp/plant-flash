// Applies supabase/migrations/*.sql to the central database in filename order, once each.
// Usage:  npm run db:migrate            (apply new migrations)
//         npm run db:migrate -- --seed  (also run supabase/seed.sql)
// Needs DATABASE_URL in .env. Applied files are recorded in public.schema_migrations.
import { readdir, readFile } from 'node:fs/promises';
import pg from 'pg';

const dir = new URL('../supabase/migrations/', import.meta.url);
const seed = process.argv.includes('--seed');
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is missing. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const client = new pg.Client({ connectionString, ssl: { rejectUnauthorized: false } });

try {
  await client.connect();
  await client.query(`
    create table if not exists public.schema_migrations (
      filename   text primary key,
      applied_at timestamptz not null default now()
    )`);
  await client.query('alter table public.schema_migrations enable row level security');
  const { rows } = await client.query('select filename from public.schema_migrations');
  const applied = new Set(rows.map((r) => r.filename));

  const files = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort();
  for (const file of files) {
    if (applied.has(file)) {
      console.log(`  skip   ${file}`);
      continue;
    }
    const sql = await readFile(new URL(file, dir), 'utf8');
    await client.query('begin');
    try {
      await client.query(sql);
      await client.query('insert into public.schema_migrations (filename) values ($1)', [file]);
      await client.query('commit');
      console.log(`  apply  ${file}`);
    } catch (err) {
      await client.query('rollback');
      throw new Error(`${file}: ${err.message}`);
    }
  }

  if (seed) {
    const { rows: seeded } = await client.query(await readFile(new URL('../supabase/seed.sql', import.meta.url), 'utf8'));
    console.log(`  seed   demo garden added for ${seeded.length} user(s)`);
  }
  console.log('Database is up to date.');
} catch (err) {
  console.error('Migration failed:', err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
