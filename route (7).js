import QRCode from 'qrcode'
import supabase from '../../../../lib/db.js'
import { getMerchant, ok, err } from '../../../../lib/auth.js'

const BASE = process.env.NEXT_PUBLIC_BASE_URL || 'https://kashe-app.vercel.app'

export async function POST(req) {
  const m = await getMerchant(req)
  if (!m) return err('Login required', 401)
  const staticUrl = `${BASE}/pay/merchant/${m.merchant_id}`
  const qrDataUrl = await QRCode.toDataURL(staticUrl, { errorCorrectionLevel:'H', margin:2, width:400, color:{ dark:'#0b0e0f', light:'#f7f4ef' } })
  await supabase.from('merchants').update({ static_qr_url: qrDataUrl, static_pay_url: staticUrl }).eq('merchant_id', m.merchant_id)
  return ok({ success:true, qrDataUrl, staticUrl })
}
