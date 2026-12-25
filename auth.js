// Login and salted password hashing (PBKDF2)
const Auth = {
  user: null,
  toHex: bytes => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join(''),
  async hash(password, salt) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    return Auth.toHex(await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, key, 256));
  },
  // Returns the two fields to store for a new password
  async secret(password) {
    const salt = Auth.toHex(crypto.getRandomValues(new Uint8Array(16)));
    return { salt, passwordHash: await Auth.hash(password, salt) };
  },
  async login(username, password) {
    const user = (await DB.all('users')).find(u => u.username === username.trim().toLowerCase());
    if (!user || !user.active || await Auth.hash(password, user.salt) !== user.passwordHash) return false;
    Auth.user = user;
    return true;
  }
};