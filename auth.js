import supabase from '../../../../lib/db.js'
import { getConsumer, ok, err } from '../../../../lib/auth.js'
import { getWallet, topUp } from '../../../../lib/wallet.js'

export async function GET(req) {
  const c = await getConsumer(req)
  if (!c) return err('Login required', 401)
  return ok(await getWallet(c.consumer_id))
}

export async function POST(req) {
  const c = await getConsumer(req)
  if (!c) return err('Login required', 401)
  const b = await req.json().catch(() => ({}))
  if (!b.amount || parseFloat(b.amount) < 10) return err('Minimum D10')
  return ok(await topUp(c.consumer_id, parseFloat(b.amount), b.source||'MOBILE_MONEY', null))
}
