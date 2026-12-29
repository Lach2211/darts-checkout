/* Supabase-Synchronisierung. Lokale und ältere Online-Spielstände nutzen dieselbe Migration. */
(() => {
  'use strict';
  const BASE = 'https://mbpomocjvwxjtprhqjxz.supabase.co';
  const KEY = 'sb_publishable_qtCpZ1w0pKQ2QqA56pWirg_LuCmVoHF';
  const SESSION_KEY = 'trianglePuzzleCloudSessionV1';
  const bridge = window.TriangleCloudBridge;
  if (typeof bridge?.normalize !== 'function') return;
  const {normalize} = bridge;

  const $ = id => document.getElementById(id);
  const badge = $('cloudOpen'), form = $('cloudForm'), message = $('cloudMessage');
  const mail = $('cloudMail'), pass = $('cloudPass');
  const signout = $('cloudSignOut'), retry = $('cloudRetry');
  let session = null, generation = 0, pending = null, timer = null, queued = false;

  function status(mode, text, error = false) {
    const labels = { local: 'Anmelden', syncing: 'Speichern …', online: 'Verbunden', error: 'Offline' };
    const titles = {
      local: 'Spielstand auf diesem Gerät · Anmelden', syncing: 'Spielstand wird abgeglichen',
      online: 'Spielstand verbunden · Konto öffnen', error: 'Spielstand nur lokal · Erneut versuchen'
    };
    badge.dataset.status = mode;
    badge.title = titles[mode];
    badge.setAttribute('aria-label', badge.title);
    $('cloudLabel').textContent = labels[mode];
    form.hidden = !!session;
    signout.hidden = !session;
    retry.hidden = !session || mode !== 'error';
    message.dataset.error = String(error);
    message.textContent = text;
  }

  const localMessage = 'Auf diesem Gerät wird automatisch gespeichert. Melde dich auf allen Geräten mit derselben E-Mail-Adresse an, um Sterne, Bestzeiten und deinen Spielstand abzugleichen.';
  function readSession() {
    try {
      const value = JSON.parse(localStorage.getItem(SESSION_KEY));
      if (value?.user?.id && value.refresh_token) return value;
    } catch { /* Lokaler Speicher ist nicht in allen Browsermodi verfügbar. */ }
    return null;
  }

  function storeSession(value) {
    session = value;
    try {
      if (value) localStorage.setItem(SESSION_KEY, JSON.stringify(value));
      else localStorage.removeItem(SESSION_KEY);
    } catch { /* Im aktuellen Tab weiterspielen. */ }
  }

  function sessionFrom(data) {
    if (!data?.user?.id || !data.access_token || !data.refresh_token) {
      throw Error('Die Anmeldung war unvollständig. Bitte versuche es erneut.');
    }
    return {
      access_token: data.access_token, refresh_token: data.refresh_token,
      user: { id: data.user.id, email: data.user.email || '' },
      expires_at: Date.now() + Math.max(60, Number(data.expires_in) || 3600) * 1000
    };
  }

  // Nach einem Kontowechsel dürfen alte Anfragen weder die Oberfläche noch den Spielstand ändern.
  function cancel() {
    generation++;
    clearTimeout(timer);
    queued = false;
    pending?.abort();
    pending = null;
    $('cloudSignIn').disabled = $('cloudSignUp').disabled = false;
    pass.value = '';
  }

  async function request(path, { method = 'POST', token, data, controller = new AbortController() } = {}) {
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(BASE + path, {
        method, signal: controller.signal,
        headers: {
          apikey: KEY, 'Content-Type': 'application/json',
          ...(token && {Authorization: 'Bearer ' + token}),
          ...(path.startsWith('/rest/') && method === 'POST' &&
            {Prefer: 'resolution=merge-duplicates,return=minimal'})
        },
        body: JSON.stringify(data)
      });
      const text = await response.text();
      let json;
      try { json = JSON.parse(text); } catch { /* Leerer POST-Erfolg oder Serverfehler. */ }
      if (!response.ok) {
        const code = json?.error_code || json?.code;
        const reason = {
          invalid_credentials: 'Prüfe deine E-Mail-Adresse und dein Passwort.',
          email_not_confirmed: 'Bitte bestätige zuerst den Link in deiner E-Mail.',
          user_already_exists: 'Diese E-Mail-Adresse ist bereits registriert.',
          weak_password: 'Bitte wähle ein stärkeres Passwort.',
          signup_disabled: 'Eine Registrierung ist zurzeit nicht möglich.'
        }[code];
        const description = response.status === 429 ? 'Zu viele Versuche. Bitte warte einen Moment.'
          : reason || 'Die Anfrage ist fehlgeschlagen (HTTP ' + response.status + ').';
        throw Object.assign(Error(description), {status: response.status, code});
      }
      return json;
    } catch (error) {
      if (error.status) throw error;
      throw Error(controller.signal.aborted ? 'Der Server antwortet nicht rechtzeitig.' : 'Bitte prüfe deine Internetverbindung.');
    } finally {
      clearTimeout(timeout);
    }
  }

  function merge(local, remote) {
    const a = normalize(local), b = normalize(remote);
    const records = { ...a.records };
    for (const [level, other] of Object.entries(b.records)) {
      const old = records[level] || { stars: 0, best: 0 };
      const times = [old.best, other.best].filter(time => time > 0);
      records[level] = {
        stars: Math.max(old.stars, other.stars),
        best: times.length ? Math.min(...times) : 0
      };
    }
    const [latest, older] = a.savedAt >= b.savedAt ? [a, b] : [b, a];
    const gates = {}, runs = {};
    const starts = Object.keys(latest.gates);
    const active = starts.filter(start => +start <= latest.lastLevel).at(-1);
    const progress = latest.summary ? null : latest.progress;
    for (const start of starts) {
      gates[start] = Math.max(a.gates[start], b.gates[start]);
      // Nach einem Sieg bleibt der Platz für diese Schwierigkeit leer.
      if (start === active && !progress && latest.records[latest.lastLevel]) continue;
      const current = latest.runs[start], paused = older.runs[start];
      // Eine bewusst gestartete Wiederholung bleibt erhalten. Alte Partien
      // werden nur ergänzt, wenn das Level noch auf keinem Gerät gelöst ist.
      if (current && (start === active || latest.records[current.level] || !records[current.level])) {
        runs[start] = current;
      } else if (paused && !records[paused.level]) {
        runs[start] = paused;
      }
    }
    return { ...latest, unlocked: Math.max(a.unlocked, b.unlocked), records, gates, runs, progress };
  }

  function stable(save) {
    // JSONB kann dieselben Felder in einer anderen Reihenfolge zurückgeben.
    return JSON.stringify(normalize(save), (_, value) => {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
      return Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]));
    });
  }

  async function sync() {
    if (!session) return;
    if (pending) { queued = true; return; }
    clearTimeout(timer);
    const run = generation;
    const controller = pending = new AbortController();
    const id = session.user.id;
    const name = session.user.email || 'Spieler';
    const endpoint = '/rest/v1/triangle_puzzle_saves?';
    status('syncing', 'Angemeldet als ' + name + '. Dein Spielstand wird abgeglichen …');
    let refresh = !session.access_token || !(session.expires_at > Date.now() + 120000);
    let refreshed = false;
    try {
      while (run === generation) {
        if (refresh) {
          let data;
          try {
            data = await request('/auth/v1/token?grant_type=refresh_token', {
              controller, data: {refresh_token: session.refresh_token}
            });
          } catch (e) {
            if (run !== generation) return;
            if ([400, 401, 403].includes(e.status)) {
              storeSession(null);
              status('local', 'Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.', true);
              return;
            }
            throw e;
          }
          if (run !== generation) return;
          const renewed = sessionFrom(data);
          if (renewed.user.id !== id) throw Error('Bitte melde dich erneut an.');
          storeSession(renewed);
          refreshed = true;
        }

        const token = session.access_token;
        try {
          const rows = await request(endpoint + 'user_id=eq.' + encodeURIComponent(id) + '&select=save_data',
            {method: 'GET', token, controller});
          if (run !== generation) return;
          if (!Array.isArray(rows) || (rows.length && typeof rows[0]?.save_data !== 'object')) {
            throw Error('Der Online-Spielstand konnte nicht gelesen werden.');
          }
          const remote = rows[0]?.save_data || {};
          const local = bridge.getLocal();
          const merged = merge(local, remote);
          if (stable(local) !== stable(merged)) bridge.apply(merged);
          if (stable(remote) !== stable(merged) || !rows.length) {
            await request(endpoint + 'on_conflict=user_id', {
              token, controller,
              data: [{user_id: id, save_data: merged, updated_at: new Date().toISOString()}]
            });
          }
          if (run === generation) {
            status('online', 'Angemeldet als ' + name + '. Der Spielstand wird automatisch abgeglichen.');
          }
          return;
        } catch (error) {
          if (error.status !== 401 || refreshed) throw error;
          refresh = true;
        }
      }
    } catch (error) {
      if (run === generation) {
        status('error', 'Angemeldet als ' + name + '. Der Abgleich ist fehlgeschlagen. ' + error.message, true);
      }
    } finally {
      if (run === generation) {
        pending = null;
        if (queued) { queued = false; schedule(400); }
      }
    }
  }

  function schedule(delay) {
    if (!session) return;
    clearTimeout(timer);
    timer = setTimeout(sync, delay);
  }

  async function signIn(register) {
    if (session || pending || !form.reportValidity()) return;
    const email = mail.value.trim(), password = pass.value;
    if (!email || !password) return status('local', 'Bitte gib E-Mail-Adresse und Passwort ein.', true);
    if (register && password.length < 6) return status('local', 'Das Passwort braucht mindestens sechs Zeichen.', true);

    const run = generation, controller = pending = new AbortController();
    $('cloudSignIn').disabled = $('cloudSignUp').disabled = true;
    status('local', register ? 'Registrierung läuft …' : 'Anmeldung läuft …');
    try {
      const redirect = encodeURIComponent('https://lach2211.github.io/darts-checkout/dreiecks-puzzle/');
      const path = register ? 'signup?redirect_to=' + redirect : 'token?grant_type=password';
      const data = await request('/auth/v1/' + path, {controller, data: { email, password }});
      if (run !== generation) return;
      if (register && data?.id && !data.access_token) {
        status('local', 'Bitte bestätige den Link in deiner E-Mail und melde dich danach hier an.');
      } else {
        storeSession(sessionFrom(data));
      }
      pass.value = '';
    } catch (error) {
      if (run === generation) status('local', error.message, true);
    } finally {
      if (run === generation) {
        pending = null;
        $('cloudSignIn').disabled = $('cloudSignUp').disabled = false;
        if (session) sync();
      }
    }
  }

  form.addEventListener('submit', event => { event.preventDefault(); signIn(false); });
  $('cloudSignUp').addEventListener('click', event => { event.preventDefault(); signIn(true); });
  retry.addEventListener('click', sync);
  signout.addEventListener('click', () => {
    const token = session?.access_token;
    cancel();
    storeSession(null);
    mail.value = '';
    status('local', 'Auf diesem Gerät abgemeldet. Dein lokaler Spielstand bleibt erhalten.');
    if (token) request('/auth/v1/logout?scope=local', {token}).catch(() => {});
  });

  window.addEventListener('triangle-puzzle-save', () => schedule(750));
  window.addEventListener('online', () => schedule(250));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) schedule(350);
  });
  window.addEventListener('storage', event => {
    if (event.key !== SESSION_KEY && event.key !== null) return;
    cancel();
    session = readSession();
    if (session) sync();
    else status('local', localMessage);
  });

  session = readSession();
  if (session) sync();
  else status('local', localMessage);
})();
