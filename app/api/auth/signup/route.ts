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

    // ---- Basic validation ----
    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password required" },
        { status: 400 }
      )
    }

    const normalizedEmail = email.toLowerCase().trim()

    // ---- Check existing user ----
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail }
    })

    if (existingUser) {
      return NextResponse.json(
        { message: "User already exists" },
        { status: 409 }
      )
    }

    // ---- Hash password ----
    const hashedPassword = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16,
      timeCost: 3,
      parallelism: 1
    })

    // ---- Create user + profile atomically ----
    const { user, profile } = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: normalizedEmail,
          password: hashedPassword
        }
      })

      const profile = await tx.userProfile.create({
        data: {
          userId: user.id,
          email: normalizedEmail,
          name: null // keep profile minimal at signup
        }
      })

      return { user, profile }
    })

    // ---- Issue JWT ----
    const token = await createJWT(user.id)

    const response = NextResponse.json(
      {
        message: "User created successfully",
        userId: user.id,
        profileId: profile.id
      },
      { status: 201 }
    )

    // ---- Set auth cookie ----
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

