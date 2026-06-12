import supabase from '../../../../lib/db.js'
import { getAdmin, ok, err } from '../../../../lib/auth.js'

export async function GET(req) {
  const a = await getAdmin(req)
  if (!a) return err('Unauthorized', 401)
  const [{ count: mc }, { count: cc }, { data: txns = [] }, { data: pAdv = [] }, { data: wallets = [] }] = await Promise.all([
    supabase.from('merchants').select('*',{count:'exact',head:true}),
    supabase.from('consumers').select('*',{count:'exact',head:true}),
    supabase.from('transactions').select('amount').eq('type','PAYMENT').eq('status','SETTLED').gte('created_at', new Date(Date.now()-30*86400000).toISOString()),
    supabase.from('advances').select('*').eq('status','PENDING'),
    supabase.from('wallets').select('balance'),
  ])
  return ok({ merchantCount: mc||0, consumerCount: cc||0, monthlyGMV: txns.reduce((s,t)=>s+parseFloat(t.amount),0), totalFloat: wallets.reduce((s,w)=>s+parseFloat(w.balance),0), pendingAdvances: pAdv.length, txnCount: txns.length })
}
