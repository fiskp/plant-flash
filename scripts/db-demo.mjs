// Submission 1 demo: save a row to the central Supabase Postgres database and read it back.
// Usage:  npm run db:demo -- "Daksha Arvind"
// Needs DATABASE_URL in .env (Supabase -> Project Settings -> Database -> Connection string).
import pg from 'pg';

const member = process.argv[2] ?? 'Daksha Arvind';
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is missing. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const client = new pg.Client({ connectionString, ssl: { rejectUnauthorized: false } });

try {
  await client.connect();
  const { rows: [server] } = await client.query('select current_database() as db, inet_server_addr() as host, version()');
  console.log(`Connected to "${server.db}" on ${server.host}\n${server.version}\n`);

  await client.query(`
    create table if not exists public.setup_demo (
      id         bigint generated always as identity primary key,
      member     text not null,
      message    text not null,
      created_at timestamptz not null default now()
    )`);
  // Server-side demo table only: keep it hidden from the public API.
  await client.query('alter table public.setup_demo enable row level security');

  const { rows: [saved] } = await client.query(
    'insert into public.setup_demo (member, message) values ($1, $2) returning *',
    [member, `Hello from ${member}'s IDE`],
  );
  console.log('SAVED:', saved);

  const { rows } = await client.query(
    'select id, member, message, created_at from public.setup_demo order by created_at desc limit 10',
  );
  console.log('\nRETRIEVED (latest 10 rows from the central DB):');
  console.table(rows);
} catch (err) {
  console.error('Database demo failed:', err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
