// Hospital name, theme colour and dark mode, plus table search and sorting
const Settings = {
  data: { key: 'settings', hospital: 'Hospital MS', color: '#0b6e75' },
  apply() {
    const { hospital, color } = Settings.data;
    document.documentElement.style.setProperty('--brand', color);
    document.title = hospital;
    document.querySelectorAll('#loginForm h1, aside h2').forEach(el => el.textContent = '✚ ' + hospital);
  },
  async load() {
    Settings.data = (await DB.get('meta', 'settings')) || Settings.data;
    Settings.apply();
  }
};

App.modules.settings = {
  title: '⚙ Settings', roles: ['admin'],
  async render(el) {
    el.onclick = null;
    el.innerHTML = `<h1>Settings</h1><button class="primary" id="edit">Change name and colour</button>`;
    el.querySelector('#edit').onclick = () => UI.form('Settings', [
      { name: 'hospital', label: 'Hospital name', value: Settings.data.hospital },
      { name: 'color', label: 'Theme colour', type: 'color', value: Settings.data.color }
    ], async d => {
      if (!d.hospital.trim()) return 'Enter the hospital name.';
      Settings.data = { key: 'settings', hospital: d.hospital.trim(), color: d.color };
      await DB.update('meta', Settings.data);
      Settings.apply();
      UI.toast('Settings saved.');
    });
  }
};

// Search box above each table
document.addEventListener('input', e => {
  if (!e.target.classList.contains('find')) return;
  const q = e.target.value.toLowerCase();
  e.target.nextElementSibling.querySelectorAll('tbody tr').forEach(tr => tr.hidden = !tr.textContent.toLowerCase().includes(q));
});
// Click a column heading to sort
document.addEventListener('click', e => {
  if (e.target.tagName !== 'TH' || !e.target.textContent) return;
  const th = e.target, body = th.closest('table').tBodies[0];
  const dir = th.dataset.dir === '1' ? -1 : 1;
  th.dataset.dir = dir;
  [...body.rows].filter(r => r.cells.length > 1)
    .sort((a, b) => dir * a.cells[th.cellIndex].textContent.localeCompare(b.cells[th.cellIndex].textContent, undefined, { numeric: true }))
    .forEach(r => body.appendChild(r));
});

try { document.body.classList.toggle('dark', localStorage.getItem('hms-dark') === '1'); } catch (e) {}
document.getElementById('dark').onclick = () => {
  const on = document.body.classList.toggle('dark');
  try { localStorage.setItem('hms-dark', on ? '1' : '0'); } catch (e) {}
};