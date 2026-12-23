import { tautan } from '../lib/data.mjs';

export const GET = () => new Response(JSON.stringify(tautan), { headers: { 'Content-Type': 'application/json' } });
