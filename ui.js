// Shared messages, tables and modal forms
const UI = {
  toast(text, isError) {
    const p = document.createElement('p');
    p.textContent = text;
    if (isError) p.className = 'error';
    document.getElementById('toast').appendChild(p);
    setTimeout(() => p.remove(), 4000);
  },
  table(heads, rows) {
    return `<input class="find" type="search" placeholder="Search..." aria-label="Search table"><div class="scroll"><table><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('') ||
      `<tr><td colspan="${heads.length}">No records.</td></tr>`}</tbody></table></div>`;
  },
  // fields: {name, label, type, value, options:[[value,text]], required}
  form(title, fields, onSave) {
    const box = document.getElementById('modal');
    box.innerHTML = `<form><h3>${esc(title)}</h3>${fields.map(f => `<label>${esc(f.label)}${f.options
      ? `<select name="${f.name}">${f.options.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(f.value) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`
      : `<input name="${f.name}" type="${f.type || 'text'}" value="${esc(f.value)}" maxlength="100" ${f.required === false ? '' : 'required'}>`}</label>`).join('')}
      <p class="err" role="alert"></p>
      <label class="show"><input type="checkbox" id="showPass"> Show password</label>
      <div class="actions"><button type="button" id="cancel">Cancel</button><button class="primary">Save</button></div></form>`;
    const show = box.querySelector('#showPass'), passwords = box.querySelectorAll('input[type=password]');
    show.parentElement.hidden = !passwords.length;
    show.onchange = () => passwords.forEach(i => i.type = show.checked ? 'text' : 'password');
    // Errors appear inside the pop-up so they are never hidden behind it
    const fail = text => box.querySelector('.err').textContent = text;
    box.querySelector('#cancel').onclick = () => box.close();
    box.querySelector('form').onsubmit = async e => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.target));
      // onSave returns an error message, or nothing on success
      try {
        const error = await onSave(data);
        if (error) return fail(error);
        box.close();
      } catch (err) {
        fail(err && err.name === 'ConstraintError' ? 'That record already exists.' : 'Could not save.');
      }
    };
    box.showModal();
  },
  // Styled yes/no pop-up; resolves to true or false
  confirm(text) {
    const box = document.getElementById('modal');
    box.innerHTML = `<h3>${esc(text)}</h3><div class="actions"><button id="no">Cancel</button><button id="yes" class="primary">Yes, delete</button></div>`;
    box.showModal();
    return new Promise(done => {
      box.onclose = () => { box.onclose = null; done(box.returnValue === 'yes'); };
      box.returnValue = '';
      box.querySelector('#no').onclick = () => box.close('no');
      box.querySelector('#yes').onclick = () => box.close('yes');
    });
  }
};