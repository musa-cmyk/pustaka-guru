import { daftarPeriksa } from '../lib/data.mjs';

export const GET = () => new Response(JSON.stringify(daftarPeriksa), { headers: { 'Content-Type': 'application/json' } });
