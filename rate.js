import bcrypt from 'bcryptjs'
import supabase from '../../../../lib/db.js'
import { signConsumer, ok, err } from '../../../../lib/auth.js'
import { getWallet, topUp } from '../../../../lib/wallet.js'
import { registerLimit, ip } from '../../../../lib/rate.js'

export async function POST(req) {
  const lim = registerLimit(ip(req))
  if (!lim.ok) return err('Too many requests', 429)
  const b = await req.json().catch(() => ({}))
  if (!b.phone || !b.pin) return err('Phone and PIN required')
  if (String(b.pin).length !== 4) return err('PIN must be 4 digits')
  const { data: ex } = await supabase.from('consumers').select('consumer_id').eq('phone', b.phone).single()
  if (ex) return err('Phone already registered')
  const pinHash = await bcrypt.hash(String(b.pin), 12)
  const consumerId = 'KASHE-CSM-' + Math.random().toString(36).slice(2,8).toUpperCase()
  const { error } = await supabase.from('consumers').insert({ consumer_id: consumerId, phone: b.phone, name: b.name||'Kashe User', pin_hash: pinHash, kyc_tier:1, status:'active' })
  if (error) return err('Registration failed', 500)
  await getWallet(consumerId)
  if (process.env.DEMO_MODE === 'true') await topUp(consumerId, 5000, 'SEED', 'demo').catch(()=>{})
  return ok({ success:true, consumerId, token: signConsumer(consumerId) })
}
