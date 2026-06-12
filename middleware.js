import { NextResponse } from 'next/server'

export function middleware(req) {
  const res = NextResponse.next()
  res.headers.set('X-Frame-Options', 'DENY')
  res.headers.set('X-Content-Type-Options', 'nosniff')
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload')

  if (req.nextUrl.pathname.startsWith('/api/')) {
    const origin = req.headers.get('origin')
    const allowed = ['https://kashe-app.vercel.app','https://kashe.gm','http://localhost:3000']
    if (!origin || allowed.includes(origin)) {
      res.headers.set('Access-Control-Allow-Origin', origin || '*')
      res.headers.set('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS')
      res.headers.set('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    }
    if (req.method === 'OPTIONS') return new NextResponse(null, { status:204, headers: res.headers })
  }
  return res
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] }
