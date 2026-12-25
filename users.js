// User management (admin) and password change (everyone)
App.modules.users = {
  title: 'Users', roles: ['admin'],
  async render(el) {
    const users = await DB.all('users');
    el.innerHTML = `<h1>Users</h1><button class="primary" data-act="add">+ Add user</button>
      <div class="stats">${[['Total users', users.length], ['Active', users.filter(u => u.active).length],
        ['Doctors', users.filter(u => u.role === 'doctor').length]].map(([t, n]) => `<div><b>${n}</b>${t}</div>`).join('')}</div>` +
      UI.table(['Name', 'Username', 'Role', 'Status', ''], users.map(u => [
        esc(u.name), esc(u.username), esc(u.role), u.active ? 'Active' : 'Inactive',
        `<div class="actions"><button data-act="edit" data-id="${u.id}">Edit</button>
         <button class="danger" data-act="delete" data-id="${u.id}">Delete</button></div>`]));
    el.onclick = async e => {
      const { act, id } = e.target.dataset;
      const user = users.find(u => u.id === Number(id));
      if (act === 'add' || act === 'edit') editUser(user, users, el);
      if (act === 'delete') {
        if (user.id === Auth.user.id) return UI.toast('You cannot delete your own account.', true);
        if (!await UI.confirm(`Delete user "${user.username}"?`)) return;
        await DB.remove('users', user.id);
        UI.toast('User deleted.');
        App.modules.users.render(el);
      }
    };
  }
};

function editUser(user, users, el) {
  UI.form(user ? 'Edit user' : 'Add user', [
    { name: 'name', label: 'Full name', value: user?.name },
    { name: 'username', label: 'Username', value: user?.username },
    { name: 'role', label: 'Role', value: user?.role, options: [['receptionist', 'Receptionist'], ['doctor', 'Doctor'], ['admin', 'Admin']] },
    { name: 'active', label: 'Status', value: user ? String(user.active) : 'true', options: [['true', 'Active'], ['false', 'Inactive']] },
    { name: 'password', label: user ? 'New password (leave empty to keep)' : 'Password', type: 'password', required: !user }
  ], async d => {
    const name = d.name.trim(), username = d.username.trim().toLowerCase(), active = d.active === 'true';
    if (!name) return 'Enter the name.';
    if (!/^[a-z0-9_.]{3,30}$/.test(username)) return 'Username: 3 to 30 letters, numbers, dot or underscore.';
    if (users.some(u => u.username === username && u.id !== user?.id)) return 'That username is taken.';
    if (d.password && d.password.length < 6) return 'Password needs at least 6 characters.';
    if (user?.id === Auth.user.id && (d.role !== 'admin' || !active)) return 'You cannot remove your own admin access.';
    const record = { ...user, name, username, role: d.role, active, ...(d.password ? await Auth.secret(d.password) : {}) };
    await DB[user ? 'update' : 'add']('users', record);
    UI.toast('User saved.');
    App.modules.users.render(el);
  });
}

App.modules.account = {
  title: 'My account', roles: ['admin', 'receptionist', 'doctor'],
  async render(el) {
    el.onclick = null;
    el.innerHTML = `<h1>My account</h1><p>${esc(Auth.user.name)} · ${esc(Auth.user.role)}</p><button class="primary" id="change">Change password</button>`;
    el.querySelector('#change').onclick = () => UI.form('Change password', [
      { name: 'old', label: 'Current password', type: 'password' },
      { name: 'next', label: 'New password', type: 'password' }
    ], async d => {
      if (await Auth.hash(d.old, Auth.user.salt) !== Auth.user.passwordHash) return 'Current password is wrong.';
      if (d.next.length < 6) return 'Password needs at least 6 characters.';
      Object.assign(Auth.user, await Auth.secret(d.next));
      await DB.update('users', Auth.user);
      UI.toast('Password changed.');
    });
  }
};