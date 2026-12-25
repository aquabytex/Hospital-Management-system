// Test accounts, added only when there are no users
async function seed() {
  if ((await DB.all('users')).length) return;
  for (const [username, name, role, password] of [
    ['admin', 'System Admin', 'admin', 'admin123'],
    ['reception', 'Sample Receptionist', 'receptionist', 'reception123'],
    ['doctor', 'Sample Doctor', 'doctor', 'doctor123']
  ]) await DB.add('users', { username, name, role, active: true, ...(await Auth.secret(password)) });
}