export async function apiGet(path) {
  var res = await fetch(path, { credentials: 'include' });
  var data;
  try { data = await res.json(); } catch (e) { throw new Error('请求失败 (' + res.status + ')'); }
  if (!res.ok || data.success === false) throw new Error((data && data.message) || ('请求失败 (' + res.status + ')'));
  return data;
}

export async function apiDelete(path, body) {
  var opts = { method: 'DELETE', credentials: 'include', headers: { 'Content-Type': 'application/json' } };
  if (body !== undefined) opts.body = JSON.stringify(body);
  var res = await fetch(path, opts);
  var data;
  try { data = await res.json(); } catch (e) { throw new Error('请求失败 (' + res.status + ')'); }
  if (!res.ok || data.success === false) throw new Error((data && data.message) || ('请求失败 (' + res.status + ')'));
  return data;
}

export async function apiPost(path, body) {
  var res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body || {})
  });
  var data;
  try { data = await res.json(); } catch (e) { throw new Error('请求失败 (' + res.status + ')'); }
  if (!res.ok || data.success === false) throw new Error((data && data.message) || ('请求失败 (' + res.status + ')'));
  return data;
}

export async function apiPut(path, body) {
  var res = await fetch(path, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body || {})
  });
  var data;
  try { data = await res.json(); } catch (e) { throw new Error('请求失败 (' + res.status + ')'); }
  if (!res.ok || data.success === false) throw new Error((data && data.message) || ('请求失败 (' + res.status + ')'));
  return data;
}

export async function apiPostForm(path, formData) {
  var res = await fetch(path, { method: 'POST', credentials: 'include', body: formData });
  var data;
  try { data = await res.json(); } catch (e) { throw new Error('请求失败 (' + res.status + ')'); }
  if (!res.ok || data.success === false) throw new Error((data && data.message) || ('请求失败 (' + res.status + ')'));
  return data;
}
