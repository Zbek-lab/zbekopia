/**
 * Zbekopia V52 — Consent Mode v2 + centre de préférences local.
 *
 * IMPORTANT : cette interface protège techniquement les tags avant consentement,
 * mais l'affichage AdSense dans l'EEE devra être relié à une CMP certifiée Google
 * depuis AdSense > Confidentialité et messages. Le bouton local reste un secours
 * et un centre de préférences lorsque la CMP Google n'est pas encore configurée.
 */
(function () {
  const KEY = "pokolab-consent-v1";
  const defaults = { analytics: false, ads: false, updatedAt: null };
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function(){ dataLayer.push(arguments); };

  gtag('consent', 'default', {
    ad_storage: 'denied',
    analytics_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
    wait_for_update: 500
  });

  function read() {
    try { return Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || '{}')); }
    catch (_) { return Object.assign({}, defaults); }
  }
  function apply(choice, persist) {
    const next = Object.assign({}, defaults, choice, { updatedAt: new Date().toISOString() });
    gtag('consent', 'update', {
      ad_storage: next.ads ? 'granted' : 'denied',
      analytics_storage: next.analytics ? 'granted' : 'denied',
      ad_user_data: next.ads ? 'granted' : 'denied',
      ad_personalization: next.ads ? 'granted' : 'denied'
    });
    if (persist !== false) localStorage.setItem(KEY, JSON.stringify(next));
    window.ZBEKOPIA_CONSENT = next;
    window.dispatchEvent(new CustomEvent('pokolab:consent', { detail: next }));
    return next;
  }
  window.ZBEKOPIA_PRIVACY = { read, apply, reset(){ localStorage.removeItem(KEY); location.reload(); } };

  const saved = read();
  if (saved.updatedAt) apply(saved, false);
  else window.ZBEKOPIA_CONSENT = saved;

  function mount() {
    if (document.getElementById('pokolab-consent')) return;
    const wrap = document.createElement('div');
    wrap.id = 'pokolab-consent';
    wrap.innerHTML = `
      <div class="cmp-backdrop" hidden></div>
      <section class="cmp-banner" role="dialog" aria-modal="true" aria-labelledby="cmp-title" hidden>
        <div class="cmp-inner">
          <div><strong id="cmp-title">🍪 Vos choix de confidentialité</strong>
          <p>Zbekopia utilise des cookies facultatifs pour mesurer l’audience et, plus tard, afficher des publicités. Vous pouvez accepter, refuser ou personnaliser vos choix.</p></div>
          <div class="cmp-actions">
            <button type="button" data-cmp="reject">Tout refuser</button>
            <button type="button" data-cmp="settings">Personnaliser</button>
            <button type="button" class="cmp-primary" data-cmp="accept">Tout accepter</button>
          </div>
        </div>
      </section>
      <section class="cmp-modal" role="dialog" aria-modal="true" aria-labelledby="cmp-settings-title" hidden>
        <div class="cmp-card">
          <button class="cmp-close" type="button" aria-label="Fermer" data-cmp="close">×</button>
          <h2 id="cmp-settings-title">Gérer mes cookies</h2>
          <div class="cmp-row"><div><strong>Nécessaires</strong><p>Fonctionnement, sécurité et mémorisation de vos choix.</p></div><span>Toujours actifs</span></div>
          <label class="cmp-row"><div><strong>Mesure d’audience</strong><p>Google Analytics, uniquement après accord.</p></div><input type="checkbox" id="cmp-analytics"></label>
          <label class="cmp-row"><div><strong>Publicité</strong><p>AdSense et personnalisation publicitaire, uniquement après accord.</p></div><input type="checkbox" id="cmp-ads"></label>
          <div class="cmp-actions"><button type="button" data-cmp="reject">Tout refuser</button><button type="button" class="cmp-primary" data-cmp="save">Enregistrer mes choix</button></div>
        </div>
      </section>`;
    document.body.appendChild(wrap);
    const banner=wrap.querySelector('.cmp-banner'), modal=wrap.querySelector('.cmp-modal'), backdrop=wrap.querySelector('.cmp-backdrop');
    const analytics=wrap.querySelector('#cmp-analytics'), ads=wrap.querySelector('#cmp-ads');
    function closeAll(){ banner.hidden=true; modal.hidden=true; backdrop.hidden=true; document.documentElement.classList.remove('cmp-open'); }
    function showBanner(){ banner.hidden=false; document.documentElement.classList.add('cmp-open'); }
    function showSettings(){ const c=read(); analytics.checked=!!c.analytics; ads.checked=!!c.ads; banner.hidden=true; modal.hidden=false; backdrop.hidden=false; document.documentElement.classList.add('cmp-open'); }
    function decide(c){ apply(c); closeAll(); }
    wrap.addEventListener('click', e=>{
      const action=e.target.closest('[data-cmp]')?.dataset.cmp;
      if(!action) return;
      if(action==='accept') decide({analytics:true,ads:true});
      if(action==='reject') decide({analytics:false,ads:false});
      if(action==='settings') showSettings();
      if(action==='save') decide({analytics:analytics.checked,ads:ads.checked});
      if(action==='close') closeAll();
    });
    document.querySelectorAll('[data-open-cookie-settings]').forEach(btn=>btn.addEventListener('click', showSettings));
    if(!read().updatedAt) showBanner();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true}); else mount();
})();
