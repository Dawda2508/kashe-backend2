import bcrypt from 'bcryptjs'
import supabase from '../../../../lib/db.js'
import { signAdmin, ok, err } from '../../../../lib/auth.js'
import { authLimit, ip } from '../../../../lib/rate.js'

export async function POST(req) {
  const lim = authLimit(ip(req))
  if (!lim.ok) return err('Too many attempts', 429)
  const b = await req.json().catch(() => ({}))
  if (!b.email || !b.password) return err('Email and password required')
  const { data: a } = await supabase.from('admins').select('*').eq('email', b.email.toLowerCase()).single()
  if (!a) return err('Invalid credentials', 401)
  const valid = await bcrypt.compare(b.password, a.password_hash)
  if (!valid) return err('Invalid credentials', 401)
  return ok({ success:true, adminId: a.admin_id, name: a.name, role: a.role, token: signAdmin(a.admin_id, a.role) })
}
