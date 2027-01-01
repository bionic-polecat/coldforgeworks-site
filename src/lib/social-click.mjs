const valid = /^(home|links|stillwater|signal-peak|gaming|studio|freight-entrances|guides|about)\/(facebook|instagram|tiktok|pinterest|youtube|reddit|x|internal|other)\/(zip|etsy|revive|map|ios|android)$/;
export async function countClick(request, store, day = new Date().toISOString().slice(0,10)) {
  const url = new URL(request.url);
  const path = url.pathname.slice('/api/social-click/'.length);
  const h = request.headers;
  if (request.method !== 'POST' || url.origin !== 'https://coldforgeworks.com' || url.search ||
      !url.pathname.startsWith('/api/social-click/') || !valid.test(path) ||
      h.get('origin') !== url.origin || h.get('x-cfw-click') !== '1' ||
      h.get('sec-fetch-site') !== 'same-origin' || h.get('dnt') === '1' || h.get('sec-gpc') === '1') return 400;
  const key = day+'/'+path;
  const db = store();
  // Approximate daily counts. Simultaneous clicks can coalesce. Never store individual events.
  const current = Number(await db.get(key)) || 0;
  await db.set(key, String(current+1));
  return 204;
}
