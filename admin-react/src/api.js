export async function apiGet(path) {
  var res = await fetch(path, { credentials: 'include' });
  var data = await res.json();
  if (!data.success) throw new Error(data.message || '请求失败');
  return data;
}
export async function apiPost(path, body) {
  var res = await fetch(path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body)
  });
  var data = await res.json();
  if (!data.success) throw new Error(data.message || '请求失败');
  return data;
}
