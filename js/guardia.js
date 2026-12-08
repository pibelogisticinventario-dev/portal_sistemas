/* PIBE Hub TI — Control de acceso de navegación.
   1) Rol SEGURIDAD (sesión de Permisos): se redirige siempre a Permisos de salida.
   2) Inicio (Dashboard), Inventario y Correos: SOLO con sesión de ADMINISTRADOR de Sistemas
      (se inicia en Tickets > "Acceso Sistemas"). Cualquier otra persona va al formulario público de tickets.
   Las páginas de Tickets (formulario público) y Permisos (con su propio login) no se protegen aquí.
   Nota: es una restricción de interfaz (navegador), no seguridad de servidor. */
(function () {
    try {
        var src = (document.currentScript && document.currentScript.src) || '';
        var base = src.replace(/js\/guardia\.js.*$/, '');
        var id = sessionStorage.getItem('PIBE_PERMISOS_SESION');
        if (id) {
            var us = JSON.parse(localStorage.getItem('pibe_permisos_usuarios_v1') || '[]');
            var u = us.filter(function (x) { return String(x.id) === String(id); })[0];
            if (u && u.rol === 'SEGURIDAD') {
                if (!/\/paginas\/permisos\//.test(location.pathname)) location.replace(base + 'paginas/permisos/permisos.html');
                return;
            }
        }
        if (/\/paginas\/(tickets|permisos)\//.test(location.pathname)) return;
        var g = JSON.parse(localStorage.getItem('PIBE_TK_ADMIN_GATE') || 'null');
        if (g && g.u && g.exp > Date.now()) return;
        location.replace(base + 'paginas/tickets/tickets.html?acceso=1');
    } catch (e) { try { location.replace((document.currentScript.src || '').replace(/js\/guardia\.js.*$/, 'paginas/tickets/tickets.html?acceso=1')); } catch (e2) {} }
})();
