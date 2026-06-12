import supabase from '../../../../lib/db.js'
import { getAdmin, ok, err } from '../../../../lib/auth.js'

export async function GET(req) {
  const a = await getAdmin(req)
  if (!a) return err('Unauthorized', 401)
  const status = new URL(req.url).searchParams.get('status') || 'PENDING'
  const { data: advances = [] } = await supabase.from('advances').select('*').eq('status', status).order('created_at',{ascending:false})
  return ok({ advances })
}
