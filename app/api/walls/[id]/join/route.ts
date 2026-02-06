import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { WallRole, WallKind } from "@/generated/prisma/client"

// POST   /api/walls/[id]/join     (requireAuth)
// DELETE /api/walls/[id]/join     (requireAuth)

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { userId } = await requireAuth()
  const wallId = params.id

  // Get user profile
  const profile = await prisma.userProfile.findFirst({
    where: { userId },
    select: { id: true }
  })

  if (!profile) {
    return NextResponse.json({ message: "Profile not found" }, { status: 403 })
  }

  // Get wall
  const wall = await prisma.wall.findUnique({
    where: { id: wallId },
    select: { id: true, kind: true }
  })

  if (!wall) {
    return NextResponse.json({ message: "Wall not found" }, { status: 404 })
  }

  // Disallow joining personal walls
  if (wall.kind === WallKind.PERSONAL) {
    return NextResponse.json(
      { message: "Cannot join a personal wall" },
      { status: 400 }
    )
  }

  // Join (idempotent)
  const membership = await prisma.wallMember.upsert({
    where: {
      wallId_userId: {
        wallId,
        userId: profile.id
      }
    },
    update: {},
    create: {
      wallId,
      userId: profile.id,
      role: WallRole.MEMBER
    }
  })

  return NextResponse.json({ membership }, { status: 201 })
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const { userId } = await requireAuth()
  const wallId = params.id

  // Get user profile
  const profile = await prisma.userProfile.findFirst({
    where: { userId },
    select: { id: true }
  })

  if (!profile) {
    return NextResponse.json({ message: "Profile not found" }, { status: 403 })
  }

  // Get wall
  const wall = await prisma.wall.findUnique({
    where: { id: wallId },
    select: { id: true, kind: true }
  })

  if (!wall) {
    return NextResponse.json({ message: "Wall not found" }, { status: 404 })
  }

  // Disallow leaving personal walls
  if (wall.kind === WallKind.PERSONAL) {
    return NextResponse.json(
      { message: "Cannot leave a personal wall" },
      { status: 400 }
    )
  }

  // Get my membership
  const myMembership = await prisma.wallMember.findUnique({
    where: {
      wallId_userId: {
        wallId,
        userId: profile.id
      }
    }
  })

  if (!myMembership) {
    return NextResponse.json({ message: "Not a member" }, { status: 400 })
  }

  // If OWNER, ensure there is another OWNER
  if (myMembership.role === WallRole.OWNER) {
    const ownerCount = await prisma.wallMember.count({
      where: {
        wallId,
        role: WallRole.OWNER
      }
    })

    if (ownerCount <= 1) {
      return NextResponse.json(
        { message: "You must transfer ownership before leaving" },
        { status: 400 }
      )
    }
  }

  await prisma.wallMember.delete({
    where: {
      wallId_userId: {
        wallId,
        userId: profile.id
      }
    }
  })

  return NextResponse.json({ message: "Left wall successfully" })
}
