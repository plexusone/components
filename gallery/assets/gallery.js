// Live brand switcher. Swaps document.documentElement[data-brand]; because every
// component reads --role-color-* / --status-color-* from :root, the whole page —
// chrome AND every Web Component (through its shadow boundary) — reskins at once.
(function () {
  var BRANDS = [
    { id: 'aistd', name: 'AIStandards.io' },
    { id: 'plexus', name: 'PlexusOne' },
    { id: 'pbhq', name: 'ProductBuildersHQ' },
  ];
  var KEY = 'plexus-components-brand';

  function nameOf(id) { for (var i = 0; i < BRANDS.length; i++) if (BRANDS[i].id === id) return BRANDS[i].name; return id; }

  function apply(id) {
    document.documentElement.setAttribute('data-brand', id);
    try { localStorage.setItem(KEY, id); } catch (e) { /* storage may be unavailable; non-fatal */ }
    var btns = document.querySelectorAll('.brandswitch button');
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', String(btns[i].dataset.brand === id));
    var out = document.querySelectorAll('[data-now-brand]');
    for (var j = 0; j < out.length; j++) out[j].textContent = nameOf(id);
  }

  function init() {
    var saved = 'aistd';
    try { saved = localStorage.getItem(KEY) || 'aistd'; } catch (e) { /* ignore */ }
    // ?brand=<id> deep-links a brand (wins over saved) and is nice for sharing.
    var q = new URLSearchParams(location.search).get('brand');
    if (q && BRANDS.some(function (b) { return b.id === q; })) saved = q;
    var host = document.querySelector('.brandswitch');
    if (host) {
      BRANDS.forEach(function (b) {
        var btn = document.createElement('button');
        btn.textContent = b.name;
        btn.dataset.brand = b.id;
        btn.type = 'button';
        btn.addEventListener('click', function () { apply(b.id); });
        host.appendChild(btn);
      });
    }
    apply(saved);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
