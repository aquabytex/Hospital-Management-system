// Escape user data before putting it into HTML
const esc = v => String(v ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Money is stored as whole paisa
const money = paisa => '৳' + (paisa / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 });