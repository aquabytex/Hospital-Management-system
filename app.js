// Navigation and startup. Each module file adds itself to App.modules.
const App = {
  modules: {},
  async show(id) {
    const mod = App.modules[id];
    if (!mod || !mod.roles.includes(Auth.user.role)) return;
    document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('active', b.dataset.id === id));
    const main = document.getElementById('main');
    main.classList.remove('enter');
    await mod.render(main);
    void main.offsetWidth; // restart the page animation
    main.classList.add('enter');
  },
  enter() {
    const allowed = Object.entries(App.modules).filter(([, m]) => m.roles.includes(Auth.user.role));
    document.getElementById('login').hidden = true;
    document.getElementById('shell').hidden = false;
    document.getElementById('who').textContent = `${Auth.user.name} (${Auth.user.role})`;
    document.getElementById('nav').innerHTML = allowed.map(([id, m]) => `<button data-id="${id}">${m.title}</button>`).join('');
    App.show(allowed[0][0]);
  },
  async start() {
    const login = document.getElementById('login');
    try {
      await DB.open();
      await seed();
      await Settings.load();
    } catch (e) {
      return UI.toast('Could not open the database. Use a current Chrome, Edge or Firefox.', true);
    }
    login.hidden = false;
    document.getElementById('loginForm').onsubmit = async e => {
      e.preventDefault();
      const form = e.target;
      if (await Auth.login(form.username.value, form.password.value)) { form.reset(); App.enter(); }
      else UI.toast('Wrong username or password, or account is inactive.', true);
    };
    document.getElementById('nav').onclick = e => e.target.dataset.id && App.show(e.target.dataset.id);
    document.getElementById('logout').onclick = () => location.reload();
  }
};