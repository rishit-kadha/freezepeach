import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { WallRole, Role } from "@/generated/prisma/client"

// PATCH  /api/walls/[id]/members/[memberId]   (OWNER / ADMIN) -> change role
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string; memberId: string } }
) {
  const { userId } = await requireAuth()
  const wallId = params.id
  const memberProfileId = params.memberId

  const { role } = await req.json()

  if (!role) {
    return NextResponse.json({ message: "role required" }, { status: 400 })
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
      return NextResponse.json({ message: "Only owner can change roles" }, { status: 403 })
    }
  }

  const updated = await prisma.wallMember.update({
    where: {
      wallId_userId: {
        wallId,
        userId: memberProfileId
      }
    },
    data: { role }
  })

  return NextResponse.json({ member: updated })
}