import supabase from '../../../../lib/db.js'
import { getAdmin, ok, err } from '../../../../lib/auth.js'

export async function POST(req) {
  const a = await getAdmin(req)
  if (!a) return err('Unauthorized', 401)
  const b = await req.json().catch(() => ({}))
  await supabase.from('advances').update({ status:'REJECTED', admin_note: b.note||null, approved_by: a.admin_id }).eq('advance_id', b.advanceId)
  return ok({ success:true })
}
