import { NextRequest, NextResponse } from "next/server"
import { jwtVerify } from "jose"

const secret = new TextEncoder().encode(process.env.JWT_SECRET!)

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Only protect selected routes (see config below)
  const token = request.cookies.get("auth")?.value

  if (!token) {
    return redirectToLogin(request)
  }

  try {
    const { payload } = await jwtVerify(token, secret)

    // Forward userId via headers (optional but powerful)
    const headers = new Headers(request.headers)
    headers.set("x-user-id", payload.sub as string)

    return NextResponse.next({
      request: { headers }
    })
  } catch {
    return redirectToLogin(request)
  }
}

function redirectToLogin(request: NextRequest) {
  const url = request.nextUrl.clone()
  url.pathname = "/auth/log-in"
  return NextResponse.redirect(url)
}

export const config = {
  matcher: [
    "/app/:path*",
    "/me/:path*",
    "/profile/:path*",
    "/settings/:path*"
  ]
}

