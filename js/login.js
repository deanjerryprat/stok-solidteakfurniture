/* login.js - halaman masuk. Setelah berhasil, pindah ke app.html */
window.Login = (function () {
  let connectPromise = null;
  let connectDone = false;

  function connectOnce() {
    if (connectDone || !DB.isConfigured() || !DB.autoConnectEnabled()) return Promise.resolve(false);
    if (connectPromise) return connectPromise;
    connectPromise = Promise.race([
      DB.connectSupabase(DB.getConfig()).then(() => true),
      new Promise(resolve => setTimeout(() => resolve(false), 12000))
    ]).then(ok => {
      connectDone = true;
      if (!ok) {
        console.warn('Koneksi Supabase lambat. Login memakai data lokal lebih dulu.');
        UI.toast('Koneksi Supabase lambat. Login memakai data lokal lebih dulu.', 'warning');
      }
      return ok;
    }).catch(e => {
      connectDone = true;
      console.warn('Supabase tidak tersambung, pakai mode lokal:', e);
      UI.toast('Supabase tidak tersambung: ' + e.message, 'warning');
      return false;
    });
    return connectPromise;
  }

  async function init() {
    DB.load();

    // Kalau sudah login, langsung lempar ke aplikasi
    if (DB.currentUser()) { location.replace('app.html#/dashboard'); return; }

    // Pasang form login lebih dulu supaya tombol Masuk selalu langsung merespons,
    // walaupun koneksi Supabase masih lambat.
    U.$('#loginForm').addEventListener('submit', async e => {
      e.preventDefault();
      const btn = e.target.querySelector('button[type=submit]');
      if (btn) { btn.disabled = true; btn.textContent = 'Memeriksa...'; }
      try {
        await connectOnce();
        const u = await DB.authenticate(U.$('#loginUsername').value, U.$('#loginPassword').value);
        if (!u) { UI.toast('Username atau password salah', 'error'); return; }
        DB.login(u);
        location.replace('app.html#/dashboard');
      } catch (err) {
        UI.toast(err.message, 'error');
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'Masuk'; }
      }
    });

    // Sambung ke Supabase di belakang layar setelah form siap dipakai.
    connectOnce();
  }

  document.addEventListener('DOMContentLoaded', init);
  return { init };
})();
