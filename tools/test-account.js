// Creates or deletes a confirmed TEST account (test-<n>@tekguide-test.invalid) for checking sign-in.
// Usage: SUPABASE_PROJECT_REF=<ref> NODE_USE_ENV_PROXY=1 node tools/test-account.js create|delete [n]
const { sql } = require('./supabase-api');
const [cmd, n = '1'] = process.argv.slice(2);
const email = `test-${Number(n)}@tekguide-test.invalid`;
(async () => {
  if (cmd === 'delete') {
    const r = await sql(`delete from auth.users where email = '${email}' returning id;`);
    console.log('Deleted', email, r.length ? r[0].id : '(none)');
    return;
  }
  if (cmd !== 'create') throw new Error('use create or delete');
  const r = await sql(`
    with u as (
      insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
        confirmation_token, recovery_token, email_change_token_new, email_change)
      values ('00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
        '${email}', crypt('TestPass-12345', gen_salt('bf')), now(),
        '{"provider":"email","providers":["email"]}', '{"test_account":true}', now(), now(), '', '', '', '')
      returning id, email)
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
      select gen_random_uuid(), id, id::text, jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true), 'email', now(), now(), now() from u
    returning user_id;`);
  console.log('Created', email, r[0].user_id, '(password TestPass-12345)');
})().catch((e) => { console.error(e.message); process.exit(1); });
