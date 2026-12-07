// One-time Stripe setup (test mode): product, monthly price, webhook. Stores the price id and
// webhook signing secret as Supabase function secrets. The signing secret is never printed.
// Usage: SUPABASE_PROJECT_REF=<ref> NODE_USE_ENV_PROXY=1 node tools/setup-stripe.js
const { call, PROJECT_REF } = require('./supabase-api');

async function stripe(path, params, method = params ? 'POST' : 'GET') {
  const r = await fetch('https://api.stripe.com/v1/' + path, {
    method,
    headers: { Authorization: 'Bearer sk_test_placeholder_added_by_proxy', 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params ? new URLSearchParams(params).toString() : undefined,
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`stripe ${path}: ${r.status} ${j.error && j.error.message}`);
  return j;
}

(async () => {
  const bal = await stripe('balance');
  if (bal.livemode) throw new Error('This is a LIVE Stripe key. Setup only runs in test mode.');

  // Product + price (reuse if already made)
  const found = await stripe('products/search?query=' + encodeURIComponent("metadata['app']:'tekguide'"));
  const product = found.data[0] || await stripe('products', { name: 'TekGuide subscription', 'metadata[app]': 'tekguide' });
  const prices = await stripe(`prices?product=${product.id}&active=true&type=recurring`);
  const price = prices.data.find((p) => p.unit_amount === 999 && p.recurring.interval === 'month') ||
    await stripe('prices', { product: product.id, currency: 'usd', unit_amount: '999', 'recurring[interval]': 'month', nickname: 'Monthly (test price)' });
  console.log('Product', product.id, '| Price', price.id, '$' + (price.unit_amount / 100) + '/' + price.recurring.interval);

  // Webhook (one per URL)
  const url = `https://${PROJECT_REF}.supabase.co/functions/v1/stripe-webhook`;
  const hooks = await stripe('webhook_endpoints?limit=100');
  const secrets = [{ name: 'STRIPE_PRICE_ID', value: price.id }];
  const existing = hooks.data.find((h) => h.url === url);
  if (existing) {
    console.log('Webhook already exists:', existing.id, '(signing secret left as is)');
  } else {
    const events = ['checkout.session.completed', 'customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted'];
    const params = { url, description: 'TekGuide subscriptions' };
    events.forEach((e, i) => { params[`enabled_events[${i}]`] = e; });
    const hook = await stripe('webhook_endpoints', params);
    secrets.push({ name: 'STRIPE_WEBHOOK_SECRET', value: hook.secret });
    console.log('Webhook created:', hook.id, 'for', events.length, 'events');
  }
  await call('POST', '/secrets', JSON.stringify(secrets), { 'Content-Type': 'application/json' });
  console.log('Saved Supabase secrets:', secrets.map((s) => s.name).join(', '));
})().catch((e) => { console.error(e.message); process.exit(1); });
