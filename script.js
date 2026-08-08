// Client-side API wrapper for server-backed JSON storage
async function api(path, opts){
  const res = await fetch(path, opts);
  const data = await res.json().catch(()=>null);
  if(!res.ok) throw data || {error:'network'};
  return data;
}

async function fetchUsers(){
  return api('/api/users');
}
async function addUser(username,password,adminKey){
  return api('/api/users', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({username,password,adminKey})});
}
async function deleteUser(username,adminKey){
  return api(`/api/users/${encodeURIComponent(username)}?adminKey=${encodeURIComponent(adminKey)}`, {method:'DELETE'});
}

async function loginUser(username,password){
  return api('/api/login', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({username,password})});
}
async function logout(){
  await api('/api/logout', {method:'POST'});
  location.href='index.html';
}
async function currentUser(){
  const s = await api('/api/session');
  return s.user || null;
}

function escapeHtml(s){ return (s+'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }

// UI helpers for admin page
async function renderAdminList(tableBody){
  const users = await fetchUsers();
  tableBody.innerHTML = '';
  users.forEach(u=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${escapeHtml(u.username)}</td><td><button class='btn btn-danger' data-username='${escapeHtml(u.username)}'>Delete</button></td>`;
    tableBody.appendChild(tr);
  });
  tableBody.querySelectorAll('button[data-username]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const username = btn.getAttribute('data-username');
      if(confirm(`Delete user ${username}?`)){
        const adminKey = prompt('Admin password');
        try{
          await deleteUser(username, adminKey);
          renderAdminList(tableBody);
        } catch(err){ alert(err.error || 'Error deleting user'); }
      }
    })
  });
}

window.merch = {fetchUsers, addUser, deleteUser, renderAdminList, loginUser, logout, currentUser};
