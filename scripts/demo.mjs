// Environment setup demo: save a message to the central Supabase database and read it back.
// Run: npm run demo
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? process.env.VITE_SUPABASE_ANON_KEY,
);

const { error: saveError } = await supabase
  .from('demo_messages')
  .insert({ content: 'Hello from Daksha \'s IDE!' });

if (saveError) {
  console.error('Save failed:', saveError.message);
  process.exit(1);
}

console.log('Message saved.');

const { data, error } = await supabase
  .from('demo_messages')
  .select('*')
  .order('created_at', { ascending: false });

if (error) {
  console.error('Retrieve failed:', error.message);
  process.exit(1);
}

console.log('Messages retrieved:', data);
