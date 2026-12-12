const $ = id => document.getElementById(id);

async function api(action, body) {
  const res = await fetch('api.php?action=' + action, body ? {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  } : undefined);
  let data;
  try { data = await res.json(); }
  catch { throw new Error('Server error. Open the app via http://localhost/airline/ (not file://)'); }
  if (!res.ok) throw new Error(data.error || 'Error');
  return data;
}
