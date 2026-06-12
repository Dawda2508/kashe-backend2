import supabase from '../../../../../lib/db.js'
import { ok, err } from '../../../../../lib/auth.js'
import { pay, topUp } from '../../../../../lib/wallet.js'

export async function POST(req, { params }) {
  const { billId } = params
  const b = await req.json().catch(() => ({}))
  const { data: bill } = await supabase.from('bills').select('*').eq('bill_id', billId).single()
  if (!bill) return err('Bill not found', 404)
  if (bill.status !== 'PENDING') return err(`Bill is ${bill.status}`, 409)
  if (new Date(bill.expires_at) < new Date()) {
    await supabase.from('bills').update({ status: 'EXPIRED' }).eq('bill_id', billId)
    return err('Bill expired', 410)
  }
  const total = parseFloat(bill.amount) + (parseFloat(b.tipAmount)||0)
  const consumerId = b.consumerId || `GUEST-${Date.now()}`
  try {
    if (process.env.DEMO_MODE === 'true') { await topUp(consumerId, total+500, 'DEMO', 'auto').catch(()=>{}) }
    const r = await pay({ consumerId, merchantId: bill.merchant_id, amount: total, billId, method: b.method||'QR' })
    if (b.consumerName || b.consumerPhone) {
      await supabase.from('transactions').update({ consumer_name: b.consumerName||'Guest', consumer_phone: b.consumerPhone||null }).eq('txn_id', r.txnId)
    }
    return ok({ success:true, txnId:r.txnId, amount:total, merchantName:bill.merchant_name, message:'Payment successful!' })
  } catch(e) { return err(e.message) }
}
