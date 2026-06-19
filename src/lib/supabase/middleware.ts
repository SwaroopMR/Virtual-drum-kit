import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({
          request,
        })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        )
      },
    },
  })

  // Safe checks: return placeholder responses if keys are missing
  if (url.includes('placeholder') || key.includes('placeholder')) {
    return supabaseResponse
  }

  // This will refresh the session if expired. Do not remove.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const path = request.nextUrl.pathname
  const isProtectedPath = ['/studio', '/dashboard', '/profile', '/recordings'].some((route) =>
    path.startsWith(route)
  )

  if (isProtectedPath && !user) {
    const urlObj = request.nextUrl.clone()
    urlObj.pathname = '/login'
    return NextResponse.redirect(urlObj)
  }

  const isAuthPath = ['/login', '/register', '/forgot-password'].some((route) =>
    path.startsWith(route)
  )
  if (isAuthPath && user) {
    const urlObj = request.nextUrl.clone()
    urlObj.pathname = '/studio'
    return NextResponse.redirect(urlObj)
  }

  return supabaseResponse
}
