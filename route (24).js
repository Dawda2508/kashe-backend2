import supabase from '../../../lib/db.js'
import { getMerchant, ok, err } from '../../../lib/auth.js'

export async function GET(req) {
  const m = await getMerchant(req)
  if (!m) return err('Login required', 401)
  const u = new URL(req.url)
  const days = parseInt(u.searchParams.get('days') || '30')
  const limit = parseInt(u.searchParams.get('limit') || '50')
  const since = new Date(Date.now() - days*86400000).toISOString()
  const { data: txns = [] } = await supabase.from('transactions').select('*').eq('merchant_id', m.merchant_id).gte('created_at', since).order('created_at', { ascending: false }).limit(limit)
  return ok({ transactions: txns, count: txns.length, total: txns.filter(t=>t.type==='PAYMENT').reduce((s,t)=>s+parseFloat(t.amount),0) })
}
