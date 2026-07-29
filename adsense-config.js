/**
 * Zbekopia V52 — Configuration Google AdSense.
 * Renseigner le client et les slots, puis activer seulement après validation AdSense
 * et configuration de la CMP certifiée Google dans « Confidentialité et messages ».
 */
window.ZBEKOPIA_ADSENSE = {
  enabled: false,
  client: "ca-pub-XXXXXXXXXXXXXXXX",
  slots: { top: "TOP_SLOT_ID", content: "CONTENT_SLOT_ID", bottom: "BOTTOM_SLOT_ID" }
};
(function () {
  let loaded=false;
  const cfg=window.ZBEKOPIA_ADSENSE||{};
  const validClient=()=>/^ca-pub-\d{16}$/.test(cfg.client||'');
  const validSlot=v=>/^\d+$/.test(String(v||''));
  function initialise(consent){
    if(loaded || !consent?.ads || !cfg.enabled || !validClient()) return;
    const active=[...document.querySelectorAll('[data-adsense-placement]')].filter(container=>{
      const slot=cfg.slots?.[container.dataset.adsensePlacement]; if(!validSlot(slot)) return false;
      const frame=container.querySelector('.pokolab-ad__frame'); if(!frame || frame.querySelector('.adsbygoogle')) return false;
      const ins=document.createElement('ins'); ins.className='adsbygoogle'; ins.style.display='block'; ins.dataset.adClient=cfg.client; ins.dataset.adSlot=slot; ins.dataset.adFormat='auto'; ins.dataset.fullWidthResponsive='true'; frame.prepend(ins); return true;
    });
    if(!active.length) return; loaded=true; document.body.classList.add('adsense-live');
    const script=document.createElement('script'); script.async=true; script.crossOrigin='anonymous'; script.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+encodeURIComponent(cfg.client);
    script.onload=()=>active.forEach(()=>{try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){console.warn('AdSense : bloc non initialisé',e)}}); document.head.appendChild(script);
  }
  window.addEventListener('pokolab:consent',e=>initialise(e.detail));
  if(window.ZBEKOPIA_CONSENT) initialise(window.ZBEKOPIA_CONSENT);
})();
