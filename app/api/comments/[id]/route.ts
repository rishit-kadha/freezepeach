import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { Role, WallRole } from "@/generated/prisma/client"

// DELETE /api/comments/[id]    (author / wall mod / wall owner / admin)

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { userId } = await requireAuth()
  const commentId = params.id

  // Get my profile
  const myProfile = await prisma.userProfile.findFirst({
    where: { userId },
    select: { id: true, role: true }
  })

  if (!myProfile) {
    return NextResponse.json({ message: "Profile not found" }, { status: 403 })
  }

  // Get comment + post + wall
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    include: {
      post: {
        select: {
          id: true,
          wallId: true
        }
      }
    }
  })

  if (!comment) {
    return NextResponse.json({ message: "Comment not found" }, { status: 404 })
  }

  if (comment.isDeleted) {
    return NextResponse.json({ message: "Comment already deleted" }, { status: 400 })
  }

  // Check if author
  const isAuthor = comment.commentorId === myProfile.id

  // Check if global admin
  const isAdmin = myProfile.role === Role.ADMIN

  // Check if wall mod/owner
  let isWallStaff = false
  if (!isAuthor && !isAdmin) {
    const membership = await prisma.wallMember.findUnique({
      where: {
        wallId_userId: {
          wallId: comment.post.wallId,
          userId: myProfile.id
        }
      }
    })

    if (membership && (membership.role === WallRole.MODERATOR || membership.role === WallRole.OWNER)) {
      isWallStaff = true
    }
  }

  if (!isAuthor && !isAdmin && !isWallStaff) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 })
  }

  // Soft delete
  await prisma.comment.update({
    where: { id: commentId },
    data: {
      isDeleted: true,
      deletedAt: new Date(),
      comment: "[deleted]"
    }
  })

  return NextResponse.json({ message: "Comment deleted" })
}
