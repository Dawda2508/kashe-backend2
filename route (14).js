import supabase from '../../../../lib/db.js'
import { getAdmin, ok, err } from '../../../../lib/auth.js'
import { issueAdvance } from '../../../../lib/wallet.js'

export async function POST(req) {
  const a = await getAdmin(req)
  if (!a) return err('Unauthorized', 401)
  const b = await req.json().catch(() => ({}))
  if (!b.advanceId) return err('advanceId required')
  const { data: adv } = await supabase.from('advances').select('*').eq('advance_id', b.advanceId).single()
  if (!adv) return err('Advance not found', 404)
  if (adv.status !== 'PENDING') return err('Advance is not pending')
  await issueAdvance({ merchantId: adv.merchant_id, principal: parseFloat(adv.principal) })
  await supabase.from('advances').update({ status:'ACTIVE', admin_note: b.note||null, approved_by: a.admin_id, approved_at: new Date().toISOString() }).eq('advance_id', b.advanceId)
  return ok({ success:true, message:'Approved and funds disbursed' })
}
