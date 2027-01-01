(() => {
  if (location.origin !== 'https://coldforgeworks.com' || location.search || location.hash ||
      ['1','yes'].includes(navigator.doNotTrack) || navigator.globalPrivacyControl) return;
  const pages = ['home','links','stillwater','signal-peak','gaming','studio','freight-entrances','guides','about'];
  const page = location.pathname === '/stillwater/signal-peak/' ? 'signal-peak' : location.pathname.replace(/^\//,'').replace(/\/$/,'') || 'home';
  if (!pages.includes(page)) return;
  const sources = ['facebook','instagram','tiktok','pinterest','youtube','reddit','x'];
  let source = 'other';
  if (document.referrer) {
    const ref = new URL(document.referrer);
    if (ref.search || ref.hash) return;
    source = sources.find(s => ref.hostname === s+'.com' || ref.hostname.endsWith('.'+s+'.com')) ||
      (ref.origin === location.origin ? 'internal' : 'other');
  }
  const destinations = new Map([['www.etsy.com','etsy'],['etsy.com','etsy'],['reviveme.gg','revive'],
    ['backdoormap.com','map'],['apps.apple.com','ios'],['play.google.com','android']]);
  document.addEventListener('click', event => {
    if (!event.isTrusted || event.defaultPrevented || !(event.target instanceof Element)) return;
    const link = event.target.closest('a[href]');
    if (!link) return;
    const dest = new URL(link.href);
    const action = dest.origin === location.origin && dest.pathname === '/stillwater/Stillwater.zip'
      ? 'zip' : destinations.get(dest.hostname);
    if (!action || dest.protocol !== 'https:') return;
    fetch('/api/social-click/'+[page,source,action].join('/'), {
      method:'POST', credentials:'omit', keepalive:true, referrerPolicy:'origin',
      headers:{'X-CFW-Click':'1'}
    }).catch(()=>{});
  });
})();
