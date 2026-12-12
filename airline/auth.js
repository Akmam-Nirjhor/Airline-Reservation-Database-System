function showMsg(text, good) {
  $('msg').textContent = text;
  $('msg').className = 'err' + (good ? ' ok' : '');
}

function setTab(login) {
  $('loginForm').hidden = !login;
  $('regForm').hidden = login;
  $('tabLogin').className = login ? 'active' : '';
  $('tabReg').className = login ? '' : 'active';
  $('tabs').classList.toggle('reg', !login);
  showMsg('');
}
$('tabLogin').onclick = () => setTab(true);
$('tabReg').onclick = () => setTab(false);

// password show/hide
document.querySelectorAll('.eye').forEach(btn => {
  btn.onclick = () => {
    const input = btn.parentElement.querySelector('input');
    input.type = input.type === 'password' ? 'text' : 'password';
  };
});

// Shows a loading state on the submit button and prevents double submits
async function withLoading(form, fn) {
  const btn = form.querySelector('.submit');
  btn.classList.add('loading');
  try { await fn(); } catch (err) { showMsg(err.message); }
  btn.classList.remove('loading');
}

$('loginForm').onsubmit = e => {
  e.preventDefault();
  withLoading(e.target, async () => {
    await api('login', { username: $('lUser').value, password: $('lPass').value });
    location.href = 'flights.html';
  });
};

$('regForm').onsubmit = e => {
  e.preventDefault();
  withLoading(e.target, async () => {
    await api('register', { username: $('rUser').value, email: $('rEmail').value, password: $('rPass').value });
    e.target.reset();
    setTab(true);
    showMsg('Account created! You can now log in.', true);
  });
};

// If already logged in, go straight to the flights page
api('me').then(r => { if (r.user) location.href = 'flights.html'; }).catch(() => {});
