/** Zbekopia V52 — Google Analytics 4 (désactivé jusqu'à ajout de l'identifiant). */
window.ZBEKOPIA_ANALYTICS = { enabled: false, measurementId: "G-XXXXXXXXXX" };
(function(){
  let loaded=false;
  function load(consent){
    const cfg=window.ZBEKOPIA_ANALYTICS||{};
    if(loaded || !consent?.analytics || !cfg.enabled || !/^G-[A-Z0-9]+$/.test(cfg.measurementId||'')) return;
    loaded=true;
    const s=document.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(cfg.measurementId); document.head.appendChild(s);
    window.dataLayer=window.dataLayer||[]; window.gtag=window.gtag||function(){dataLayer.push(arguments)};
    gtag('js',new Date()); gtag('config',cfg.measurementId,{anonymize_ip:true});
  }
  window.addEventListener('pokolab:consent',e=>load(e.detail));
  if(window.ZBEKOPIA_CONSENT) load(window.ZBEKOPIA_CONSENT);
})();
