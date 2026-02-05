import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { prisma } from "@/lib/prisma"
import { createJWT } from "@/lib/jwt"

export async function GET(req: NextRequest) {
  try {
    const code = req.nextUrl.searchParams.get("code")
    if (!code) return NextResponse.redirect("/login")

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
        grant_type: "authorization_code",
        code
      })
    })

    if (!tokenRes.ok) return NextResponse.redirect("/auth/log-in")

    const tokenData = await tokenRes.json()
    if (!tokenData.access_token) return NextResponse.redirect("/auth/log-in")

    // Get Google user info
    const userRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`
        }
      }
    )

    if (!userRes.ok) return NextResponse.redirect("/auth/log-in")

    const googleUser = await userRes.json()

    const { sub, email, name } = googleUser
    if (!sub || !email) return NextResponse.redirect("/auth/log-in")

    let user = await prisma.user.findFirst({
      where: {
        socialAccounts: {
          some: {
            provider: "google",
            providerAccountId: sub
          }
        }
      }
    })

    if (!user) {
      user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() }
      })
    }

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: email.toLowerCase(),
          socialAccounts: {
            create: {
              provider: "google",
              providerAccountId: sub
            }
          },
          profiles: {
            create: {
              email: email.toLowerCase(),
              name
            }
          }
        }
      })
    } else {
      await prisma.socialAccount.upsert({
        where: {
          provider_providerAccountId: {
            provider: "google",
            providerAccountId: sub
          }
        },
        update: {
          userId: user.id
        },
        create: {
          provider: "google",
          providerAccountId: sub,
          userId: user.id
        }
      })
    }

    const response = NextResponse.redirect("/")
    const jwt = await createJWT(user.id);
    response.cookies.set("auth", jwt, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7
    })

    return response
  } catch (err) {
    console.error(err)
    return NextResponse.redirect("/auth/log-in")
  }
}
