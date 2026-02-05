import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createJWT } from "@/lib/jwt"
import argon2 from "argon2"

interface SigninParams {
  email: string
  password: string
}

export async function POST(request: NextRequest) {
  try {
    const { email, password }: SigninParams = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password required" },
        { status: 400 }
      )
    }

    const normalizedEmail = email.toLowerCase().trim()

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail }
    })

    // User not found OR OAuth-only account
    if (!user || !user.password) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      )
    }

    // 🔐 Verify Argon2 hash
    const isValid = await argon2.verify(user.password, password)

    if (!isValid) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      )
    }

    const token = await createJWT(user.id)

    const response = NextResponse.json(
      { message: "Logged in successfully" },
      { status: 200 }
    )

    response.cookies.set("auth", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7
    })

    return response
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
}
