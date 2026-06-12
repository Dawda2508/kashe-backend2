import QRCode from 'qrcode'
import supabase from '../../../../lib/db.js'
import { getMerchant, ok, err } from '../../../../lib/auth.js'

const EXP = parseInt(process.env.QR_EXPIRY_MINUTES || '15')
const BASE = process.env.NEXT_PUBLIC_BASE_URL || 'https://kashe-app.vercel.app'

export async function POST(req) {
  const m = await getMerchant(req)
  if (!m) return err('Login required', 401)
  const b = await req.json().catch(() => ({}))
  let amount = 0, items = []
  if (b.items?.length > 0) {
    items = b.items.map(i => ({ name: i.name, qty: i.qty||1, price: parseFloat(i.price), subtotal: (i.qty||1)*parseFloat(i.price) }))
    amount = items.reduce((s,i) => s+i.subtotal, 0)
  } else if (b.customAmount) {
    amount = parseFloat(b.customAmount)
    items = [{ name: 'Custom charge', qty:1, price: amount, subtotal: amount }]
  }
  if (amount <= 0) return err('Amount must be greater than zero')
  const billId = `BILL-${Date.now()}-${Math.random().toString(36).slice(2,8).toUpperCase()}`
  const expiresAt = new Date(Date.now() + EXP*60000).toISOString()
  const payUrl = `${BASE}/pay/${billId}`
  const qrDataUrl = await QRCode.toDataURL(payUrl, { errorCorrectionLevel:'M', margin:2, width:300, color:{ dark:'#0b0e0f', light:'#f7f4ef' } })
  await supabase.from('bills').insert({ bill_id: billId, merchant_id: m.merchant_id, merchant_name: m.business_name, merchant_type: m.type, items, amount, currency:'GMD', reference: b.reference||null, bill_type:'standard', split_enabled:!!b.splitEnabled, tip_enabled:!!b.tipEnabled, status:'PENDING', expires_at: expiresAt, pay_url: payUrl, qr_data_url: qrDataUrl })
  return ok({ success:true, billId, amount, expiresAt, payUrl, qrDataUrl, expiryMinutes:EXP })
}
