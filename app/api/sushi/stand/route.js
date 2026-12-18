// Stand einer Sushi-Zahlung für die Dankeseite: GET /api/sushi/stand?id=<payableItemId>
import { zahlungsStand } from '../../../sushi/gastronaut';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const id = new URL(req.url).searchParams.get('id');
  const stand = await zahlungsStand(id);
  if (!stand) return Response.json({ ok: false }, { status: 404, headers: { 'cache-control': 'no-store' } });
  return Response.json({ ok: true, status: stand.status, betrag: stand.betrag, produkte: stand.produkte }, { headers: { 'cache-control': 'no-store' } });
}
