// Central database demo for plant data: writes a plant, its care schedule and a care event for
// an existing user, then reads them back with a join.
// Usage:  npm run db:plants -- you@example.com
// Needs DATABASE_URL in .env and migrations applied (npm run db:migrate).
import pg from 'pg';

const email = process.argv[2];
if (!email) {
  console.error('Pass the email of a registered user: npm run db:plants -- you@example.com');
  process.exit(1);
}
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is missing. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const client = new pg.Client({ connectionString, ssl: { rejectUnauthorized: false } });

try {
  await client.connect();
  const { rows: [user] } = await client.query('select id from auth.users where lower(email) = lower($1)', [email]);
  if (!user) throw new Error(`No registered user with email ${email}`);

  await client.query('begin');
  const { rows: [plant] } = await client.query(
    `insert into public.plants (user_id, name, species, garden_location, planted_on, growth_stage)
     values ($1, 'Demo mint', 'Mentha spicata', 'Balcony pot', current_date, 'seedling') returning *`,
    [user.id],
  );
  const { rows: [schedule] } = await client.query(
    `insert into public.care_schedules (user_id, plant_id, care_type, interval_days)
     values ($1, $2, 'water', 2) returning *`,
    [user.id, plant.id],
  );
  await client.query(
    `insert into public.care_events (user_id, plant_id, schedule_id, care_type, notes)
     values ($1, $2, $3, 'water', 'Saved from the IDE demo script')`,
    [user.id, plant.id, schedule.id],
  );
  await client.query('commit');
  console.log('SAVED plant:', { id: plant.id, name: plant.name, stage: plant.growth_stage });

  const { rows } = await client.query(
    `select p.name, p.growth_stage, s.care_type, s.interval_days,
            max(e.done_at) as last_done,
            max(e.done_at) + make_interval(days => s.interval_days) as next_due
     from public.plants p
     join public.care_schedules s on s.plant_id = p.id
     left join public.care_events e on e.schedule_id = s.id
     where p.user_id = $1
     group by p.id, s.id
     order by p.created_at desc, s.care_type`,
    [user.id],
  );
  console.log(`\nRETRIEVED care schedule for ${email}:`);
  console.table(rows);
} catch (err) {
  await client.query('rollback').catch(() => {});
  console.error('Plant demo failed:', err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
