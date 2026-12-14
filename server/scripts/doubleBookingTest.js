// Fires parallel booking requests for the SAME slot and expects exactly one to win.
// Usage: start the API, then  npm run test:double-booking   (API_URL defaults to http://localhost:5000/api)
const API = process.env.API_URL || 'http://localhost:5000/api';
const run = Date.now();

const call = async (method, path, body, token) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
};

const register = async (label, role) => {
  const { data } = await call('POST', '/auth/register', {
    name: `${label} ${run}`, email: `${label}.${run}@test.com`, password: 'secret123', role,
  });
  return data.token;
};

const main = async () => {
  const ownerToken = await register('owner', 'owner');
  const customers = await Promise.all([1, 2, 3, 4, 5].map((i) => register(`cust${i}`, 'customer')));

  const { data: t } = await call('POST', '/turfs', {
    name: `Test Turf ${run}`, address: 'Test road', area: 'Madhapur', sports: ['football'],
    pricePerHour: 800, openHour: 0, closeHour: 24,
  }, ownerToken);
  const turfId = t.turf._id;

  // a date a few days ahead so the slot is never "in the past"
  const date = new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10);
  const results = await Promise.all(
    customers.map((token) => call('POST', '/bookings', { turfId, date, slot: 18 }, token))
  );

  const wins = results.filter((r) => r.status === 201).length;
  const conflicts = results.filter((r) => r.status === 409).length;
  console.log(`Responses: ${results.map((r) => r.status).join(', ')}`);
  console.log(`Successful: ${wins}, rejected (409): ${conflicts}`);

  if (wins === 1 && conflicts === customers.length - 1) {
    console.log('PASS – double booking is prevented');
  } else {
    console.error('FAIL – expected exactly 1 success');
    process.exit(1);
  }
};

main().catch((e) => { console.error(e); process.exit(1); });
