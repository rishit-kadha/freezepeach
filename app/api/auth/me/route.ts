import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"


export async function GET() {

  const { userId } = await requireAuth()

  const profile = await prisma.userProfile.findFirst({
    where: { userId },
    select: {
      id: true,
      userId: true,
      email: true,
      name: true,
      gender: true,
      role: true,
      bio: true,
      avatarUrl: true,
      createdAt: true,
      updatedAt: true,

      _count: {
        select: {
          posts: true,
          likes: true,
          comments: true,
          wallMemberships: true
        }
      }
    }
  })

  if (!profile) {
    return NextResponse.json(
      { message: "Profile not found" },
      { status: 404 }
    )
  }

  return NextResponse.json({ profile })
}
