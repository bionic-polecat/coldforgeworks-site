import {getStore} from '@netlify/blobs';
import {countClick} from '../../../lib/social-click.mjs';
import type {APIRoute} from 'astro';
export const prerender = false;
export const POST: APIRoute = async ({request}) => {
  const status = await countClick(request, () => getStore({name:'social-daily',consistency:'strong'}));
  return new Response(null, {status,headers:{'Cache-Control':'no-store'}});
};
