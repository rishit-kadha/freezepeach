import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

// POST   /api/posts/[id]/like
// DELETE /api/posts/[id]/like

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { userId } = await requireAuth()
  const postId = params.id

  if (!postId) {
    return NextResponse.json(
      { message: "Post ID is required" },
      { status: 400 }
    )
  }

  // ensure post exists
  const postExists = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true }
  })

  if (!postExists) {
    return NextResponse.json(
      { message: "Post not found" },
      { status: 404 }
    )
  }

  // Like (idempotent)
  await prisma.like.upsert({
    where: {
      postId_userId: {
        postId,
        userId
      }
    },
    create: {
      postId,
      userId
    },
    update: {}
  })

  const likesCount = await prisma.like.count({
    where: { postId }
  })

  return NextResponse.json({
    message: "Post liked successfully",
    likesCount
  })
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { userId } = await requireAuth()
  const postId = params.id

  if (!postId) {
    return NextResponse.json(
      { message: "Post ID is required" },
      { status: 400 }
    )
  }

  // Unlike (safe even if it doesn't exist)
  await prisma.like.deleteMany({
    where: {
      postId,
      userId
    }
  })

  const likesCount = await prisma.like.count({
    where: { postId }
  })

  return NextResponse.json({
    message: "Post unliked successfully",
    likesCount
  })
}
