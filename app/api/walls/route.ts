import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { WallRole } from "@/generated/prisma/client"

// GET    /api/walls        (public) // list all walls with basic info + counts
// POST   /api/walls        (requireAuth)

export async function GET(req: NextRequest) {
  const walls = await prisma.wall.findMany({
    select: {
      id: true,
      name: true,
      description: true,
      createdAt: true,
      _count: {
        select: {
          posts: true,
          members: true
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  })

  return NextResponse.json({ walls })
}

export async function POST(req: NextRequest) {
  const { userId } = await requireAuth()

  const body = await req.json()
  const { name, description } = body

  // Basic validation
  if (!name || typeof name !== "string" || name.trim().length < 3) {
    return NextResponse.json(
      { message: "Wall name must be at least 3 characters long" },
      { status: 400 }
    )
  }

  // Create wall + make creator OWNER and MEMBER
  const wall = await prisma.wall.create({
    data: {
      name: name.trim(),
      description: description?.trim() || null,
      members: {
        create: {
          userId,
          role: WallRole.OWNER
        }
      }
    },
    select: {
      id: true,
      name: true,
      description: true,
      createdAt: true
    }
  })

  return NextResponse.json({ wall }, { status: 201 })
}
