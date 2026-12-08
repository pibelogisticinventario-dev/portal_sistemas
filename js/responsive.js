/* Etiqueta las celdas de las tablas "tabla-resp" con el nombre de su columna (para verlas como tarjetas en celular). */
(function () {
    function etiquetar(t) {
        var th = [].map.call(t.querySelectorAll('thead th'), function (x) { return x.textContent.trim(); });
        [].forEach.call(t.querySelectorAll('tbody tr'), function (tr) {
            [].forEach.call(tr.children, function (td, i) { if (td.colSpan > 1) return; td.setAttribute('data-label', th[i] || ''); });
        });
    }
    function iniciar() {
        [].forEach.call(document.querySelectorAll('table.tabla-resp'), function (t) {
            etiquetar(t);
            var tb = t.tBodies[0]; if (!tb) return;
            new MutationObserver(function () { etiquetar(t); }).observe(tb, { childList: true });
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
