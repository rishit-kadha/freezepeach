import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { WallRole, Role } from "@/generated/prisma/client"

// GET    /api/walls/[id]/members    (MODERATOR / OWNER)
// POST   /api/walls/[id]/members    (OWNER / ADMIN)  -> add moderator
// PATCH  /api/walls/[id]/members/[memberId]   (OWNER / ADMIN) -> change role
// DELETE /api/walls/[id]/members    (OWNER / ADMIN) -> remove member
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { userId } = await requireAuth()
  const wallId = params.id

  // Get my profile
  const myProfile = await prisma.userProfile.findFirst({
    where: { userId },
    select: { id: true, role: true }
  })

  if (!myProfile) {
    return NextResponse.json({ message: "Profile not found" }, { status: 403 })
  }

  // Check my membership
  const myMembership = await prisma.wallMember.findUnique({
    where: {
      wallId_userId: {
        wallId,
        userId: myProfile.id
      }
    }
  })

  if (!myMembership || (myMembership.role !== WallRole.OWNER && myMembership.role !== WallRole.MODERATOR)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 })
  }

  const members = await prisma.wallMember.findMany({
    where: { wallId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          avatarUrl: true,
          role: true
        }
      }
    },
    orderBy: { createdAt: "asc" }
  })

  return NextResponse.json({ members })
}


export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { userId } = await requireAuth()
  const wallId = params.id

  const { targetProfileId, role } = await req.json()

  if (!targetProfileId || !role) {
    return NextResponse.json({ message: "targetProfileId and role required" }, { status: 400 })
  }

  // Get my profile
  const myProfile = await prisma.userProfile.findFirst({
    where: { userId },
    select: { id: true, role: true }
  })

  if (!myProfile) {
    return NextResponse.json({ message: "Profile not found" }, { status: 403 })
  }

  // Global admin shortcut
  const isGlobalAdmin = myProfile.role === Role.ADMIN

  // Check wall role
  if (!isGlobalAdmin) {
    const myMembership = await prisma.wallMember.findUnique({
      where: {
        wallId_userId: {
          wallId,
          userId: myProfile.id
        }
      }
    })

    if (!myMembership || myMembership.role !== WallRole.OWNER) {
      return NextResponse.json({ message: "Only owner can add members" }, { status: 403 })
    }
  }

  const member = await prisma.wallMember.upsert({
    where: {
      wallId_userId: {
        wallId,
        userId: targetProfileId
      }
    },
    update: {
      role
    },
    create: {
      wallId,
      userId: targetProfileId,
      role
    }
  })

  return NextResponse.json({ member }, { status: 201 })
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const { userId } = await requireAuth()
  const wallId = params.id

  const { targetProfileId } = await req.json()

  if (!targetProfileId) {
    return NextResponse.json({ message: "targetProfileId required" }, { status: 400 })
  }

  const myProfile = await prisma.userProfile.findFirst({
    where: { userId },
    select: { id: true, role: true }
  })

  if (!myProfile) {
    return NextResponse.json({ message: "Profile not found" }, { status: 403 })
  }

  const isGlobalAdmin = myProfile.role === Role.ADMIN

  if (!isGlobalAdmin) {
    const myMembership = await prisma.wallMember.findUnique({
      where: {
        wallId_userId: {
          wallId,
          userId: myProfile.id
        }
      }
    })

    if (!myMembership || myMembership.role !== WallRole.OWNER) {
      return NextResponse.json({ message: "Only owner can remove members" }, { status: 403 })
    }
  }

  await prisma.wallMember.delete({
    where: {
      wallId_userId: {
        wallId,
        userId: targetProfileId
      }
    }
  })

  return NextResponse.json({ message: "Member removed" })
}
