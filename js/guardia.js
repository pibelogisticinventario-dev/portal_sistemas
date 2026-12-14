/* PIBE Hub TI — Control de acceso de navegación.
   1) Rol SEGURIDAD (sesión de Permisos): se redirige siempre a Permisos de salida.
   2) Inicio (Dashboard), Inventario y Correos: SOLO con sesión de ADMINISTRADOR de Sistemas.
      Si no hay sesión, se muestra el acceso de administrador en la misma página (no se redirige).
   Las páginas de Tickets (formulario público) y Permisos (con su propio login) no se protegen aquí.
   Nota: es una restricción de interfaz (navegador), no seguridad de servidor. */
(function () {
    var GATE = 'PIBE_TK_ADMIN_GATE';
    var src = (document.currentScript && document.currentScript.src) || '';
    var base = src.replace(/js\/guardia\.js.*$/, '');
    window.PIBE_LIGA_TICKETS = base + 'paginas/tickets/tickets.html';
    function sha256Hex(str) {
        const K = [], H = [];
        for (let p = 2, n = 0; n < 64; p++) {
            let primo = true;
            for (let i = 2; i * i <= p; i++) if (p % i === 0) { primo = false; break; }
            if (primo) { if (n < 8) H[n] = (Math.pow(p, 0.5) % 1 * 4294967296) | 0; K[n++] = (Math.pow(p, 1 / 3) % 1 * 4294967296) | 0; }
        }
        const rr = (v, a) => (v >>> a) | (v << (32 - a));
        const s = unescape(encodeURIComponent(str)), l = s.length, w = [];
        for (let i = 0; i < l; i++) w[i >> 2] = (w[i >> 2] | 0) | (s.charCodeAt(i) << (24 - (i % 4) * 8));
        w[l >> 2] = (w[l >> 2] | 0) | (0x80 << (24 - (l % 4) * 8));
        w[(((l + 8) >> 6) + 1) * 16 - 1] = l * 8;
        let h = H.slice(0, 8);
        for (let j = 0; j < w.length; j += 16) {
            const x = [];
            for (let i = 0; i < 16; i++) x[i] = w[j + i] | 0;
            for (let i = 16; i < 64; i++) {
                const s0 = rr(x[i - 15], 7) ^ rr(x[i - 15], 18) ^ (x[i - 15] >>> 3), s1 = rr(x[i - 2], 17) ^ rr(x[i - 2], 19) ^ (x[i - 2] >>> 10);
                x[i] = (x[i - 16] + s0 + x[i - 7] + s1) | 0;
            }
            let [a, b, c, d, e, f, g, hh] = h;
            for (let i = 0; i < 64; i++) {
                const t1 = (hh + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + x[i]) | 0;
                const t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
                hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
            }
            h = [h[0] + a | 0, h[1] + b | 0, h[2] + c | 0, h[3] + d | 0, h[4] + e | 0, h[5] + f | 0, h[6] + g | 0, h[7] + hh | 0];
        }
        return h.map(v => ('00000000' + (v >>> 0).toString(16)).slice(-8)).join('');
    }
    function gateOk() { try { var g = JSON.parse(localStorage.getItem(GATE) || 'null'); return !!(g && g.u && g.exp > Date.now()); } catch (e) { return false; } }
    try {
        var id = sessionStorage.getItem('PIBE_PERMISOS_SESION');
        if (id) {
            var us = JSON.parse(localStorage.getItem('pibe_permisos_usuarios_v1') || '[]');
            var u = us.filter(function (x) { return String(x.id) === String(id); })[0];
            if (u && u.rol === 'SEGURIDAD') {
                if (!/\/paginas\/permisos\//.test(location.pathname)) location.replace(base + 'paginas/permisos/permisos.html');
                return;
            }
        }
    } catch (e) {}
    if (/\/paginas\/(tickets|permisos)\//.test(location.pathname)) return;

    function copiarLiga(btn) {
        var url = window.PIBE_LIGA_TICKETS, ok = function () { var t = btn.textContent; btn.textContent = '✔ Liga copiada'; setTimeout(function () { btn.textContent = t; }, 2200); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { prompt('Copia la liga:', url); });
        else prompt('Copia la liga:', url);
    }
    window.pibeCopiarLigaTickets = function (btn) { copiarLiga(btn || { textContent: '' }); };

    function barraAdmin() {
        document.addEventListener('DOMContentLoaded', function () {
            var d = document.createElement('div');
            d.id = 'pibe-admin-bar';
            d.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:70;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;max-width:calc(100vw - 24px);font:600 11px Inter,system-ui,sans-serif';
            var b = 'background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:999px;padding:7px 12px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.4)';
            d.innerHTML = '<button type="button" style="' + b + '" id="pibe-b-liga">🔗 Copiar liga de tickets</button><button type="button" style="' + b + '" id="pibe-b-salir">🔒 Cerrar sesión</button>';
            var st = document.createElement('style'); st.textContent = '@media print{#pibe-admin-bar{display:none!important}}body:has(.modo-impresion) #pibe-admin-bar,body.viendo #pibe-admin-bar{display:none!important}'; document.head.appendChild(st);
            document.body.appendChild(d);
            var ocultar = function (v) { d.style.setProperty('display', v ? 'none' : 'flex', v ? 'important' : ''); };
            window.addEventListener('beforeprint', function () { ocultar(true); });
            window.addEventListener('afterprint', function () { ocultar(false); });
            if (window.matchMedia) { var mq = window.matchMedia('print'); var h = function (e) { ocultar(e.matches); }; if (mq.addEventListener) mq.addEventListener('change', h); else if (mq.addListener) mq.addListener(h); }
            document.getElementById('pibe-b-liga').onclick = function () { copiarLiga(this); };
            document.getElementById('pibe-b-salir').onclick = function () { try { localStorage.removeItem(GATE); sessionStorage.removeItem('PIBE_TK_SESION'); } catch (e) {} location.reload(); };
        });
    }
    if (gateOk()) { barraAdmin(); return; }

    // ---- sin sesión: se oculta la página y se pide el acceso de administrador ----
    var st = document.createElement('style');
    st.textContent = 'html.pibe-bloq body>*:not(#pibe-gate){display:none!important}html.pibe-bloq body{background:#090d16!important}';
    document.head.appendChild(st); document.documentElement.classList.add('pibe-bloq');

    function leerUsuario(user) {
        var cfg = window.PIBE_NUBE || {}, url = String(cfg.databaseURL || '').replace(/\/+$/, ''), ruta = (cfg.ruta || 'pibe') + '/tk';
        if (!url) { try { var l = JSON.parse(localStorage.getItem('pibe_tk_local_v1') || '{}'); return Promise.resolve((l.usuarios || {})[user] || null); } catch (e) { return Promise.resolve(null); } }
        var c = new AbortController(), tm = setTimeout(function () { c.abort(); }, 12000);
        return fetch(url + '/' + ruta + '/usuarios/' + encodeURIComponent(user) + '.json', { cache: 'no-store', signal: c.signal })
            .then(function (r) { clearTimeout(tm); if (!r.ok) throw new Error('http'); return r.json(); });
    }
    function sembrarAdmin() {   // primera vez: crea el administrador inicial (igual que la página de Tickets)
        var u = { id: 'admin', nombre: 'Administrador de Sistemas', username: 'admin', pass: 'sha256$' + sha256Hex('PIBE-TK::admin::admin123'), rol: 'ADMIN', plaza: 'CDMX', activo: true, creado: new Date().toISOString() };
        var cfg = window.PIBE_NUBE || {}, url = String(cfg.databaseURL || '').replace(/\/+$/, ''), ruta = (cfg.ruta || 'pibe') + '/tk';
        if (!url) { try { var l = JSON.parse(localStorage.getItem('pibe_tk_local_v1') || '{}'); l.usuarios = l.usuarios || {}; l.usuarios.admin = u; localStorage.setItem('pibe_tk_local_v1', JSON.stringify(l)); } catch (e) {} return Promise.resolve(u); }
        return fetch(url + '/' + ruta + '/usuarios/admin.json', { method: 'PUT', body: JSON.stringify(u) }).then(function (r) { if (!r.ok) throw new Error('http'); return u; });
    }
    document.addEventListener('DOMContentLoaded', function () {
        var d = document.createElement('div');
        d.id = 'pibe-gate';
        d.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;background:#090d16;font-family:Inter,system-ui,sans-serif;color:#e2e8f0';
        var inp = 'width:100%;box-sizing:border-box;background:rgba(2,6,23,.7);border:1px solid #334155;border-radius:12px;padding:10px 12px;color:#f1f5f9;font-size:14px';
        d.innerHTML = '<form id="pibe-gate-f" style="width:100%;max-width:360px;background:rgba(15,23,42,.9);border:1px solid #334155;border-radius:20px;padding:28px">' +
            '<div style="text-align:center;margin-bottom:18px"><div style="width:48px;height:64px;margin:0 auto 12px;background:#fff;border-radius:12px;padding:6px;box-sizing:border-box;display:flex;align-items:center;justify-content:center"><img src="' + base + 'imagenes/logos/Logos.png" alt="PIBE" style="max-width:100%;max-height:100%"></div>' +
            '<div style="font-size:20px;font-weight:800;color:#fff">PIBE Hub TI</div><div style="font-size:12px;color:#94a3b8;margin-top:4px">Acceso del administrador de Sistemas</div></div>' +
            '<label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px">Usuario</label><input id="pg-u" required autocomplete="username" style="' + inp + ';margin-bottom:12px">' +
            '<label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px">Contraseña</label><input id="pg-p" type="password" required autocomplete="current-password" style="' + inp + '">' +
            '<p id="pg-e" style="display:none;color:#fb7185;font-size:12px;font-weight:600;margin:10px 0 0"></p>' +
            '<button type="submit" id="pg-b" style="width:100%;margin-top:16px;padding:11px;border:0;border-radius:12px;background:linear-gradient(135deg,#006837,#52B043);color:#fff;font-weight:700;font-size:14px;cursor:pointer">Ingresar</button>' +
            '<p style="text-align:center;font-size:11px;color:#64748b;margin:14px 0 0">¿Necesitas reportar un problema? <a href="' + window.PIBE_LIGA_TICKETS + '" style="color:#86efac">Generar un ticket</a></p></form>';
        document.body.appendChild(d);
        setTimeout(function () { document.getElementById('pg-u').focus(); }, 50);
        document.getElementById('pibe-gate-f').addEventListener('submit', function (ev) {
            ev.preventDefault();
            var user = document.getElementById('pg-u').value.trim().toLowerCase(), pass = document.getElementById('pg-p').value, e = document.getElementById('pg-e'), b = document.getElementById('pg-b');
            e.style.display = 'none'; b.disabled = true;
            (/^[a-z0-9._-]{3,30}$/.test(user) ? leerUsuario(user).then(function (u) { return u || (user === 'admin' ? sembrarAdmin() : null); }) : Promise.resolve(null)).then(function (u) {
                var h = 'sha256$' + sha256Hex('PIBE-TK::' + user + '::' + pass);
                if (!u || u.activo === false || u.rol !== 'ADMIN' || u.pass !== h) { e.textContent = 'Usuario o contraseña incorrectos (solo administradores).'; e.style.display = 'block'; b.disabled = false; return; }
                try { localStorage.setItem(GATE, JSON.stringify({ u: u.id, exp: Date.now() + 8 * 3600 * 1000 })); } catch (x) {}
                location.reload();
            }).catch(function () { e.textContent = 'No se pudo conectar. Revisa tu internet.'; e.style.display = 'block'; b.disabled = false; });
        });
    });
})();
