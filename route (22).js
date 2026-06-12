import supabase from '../../../../lib/db.js'
import { getAdmin, ok, err } from '../../../../lib/auth.js'

export async function GET(req) {
  const a = await getAdmin(req)
  if (!a) return err('Unauthorized', 401)
  const { data: merchants = [] } = await supabase.from('merchants').select('merchant_id,business_name,type,location,kyc_status,status,created_at,email,phone').order('created_at',{ascending:false}).limit(100)
  return ok({ merchants })
}
