import { prisma } from "@/lib/prisma";
import { useParams } from "next/navigation";
import { NextRequest ,NextResponse } from "next/server";
import { optionalAuth, requireAuth } from "@/lib/auth";
import { Role, WallRole } from "@/generated/prisma/client";

// GET    /api/posts/[id]             (public)
// PATCH  /api/posts/[id]             (author/mod/admin)
// DELETE /api/posts/[id]             (author/mod/admin)

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const postId = params.id

  if (!postId) {
    return NextResponse.json(
      { message: "Post ID is required" },
      { status: 400 }
    )
  }

  const post = await prisma.post.findUnique({
    where: { id: postId }
  })

  if (!post) {
    return NextResponse.json(
      { message: "Post not found" },
      { status: 404 }
    )
  }

  return NextResponse.json({ post })
}

export async function PATCH(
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

  const changes = await req.json()

  if (!changes || Object.keys(changes).length === 0) {
    return NextResponse.json(
      { message: "No changes provided" },
      { status: 400 }
    )
  }

  if (changes.id && changes.id !== postId) {
    return NextResponse.json(
      { message: "Post ID cannot be changed" },
      { status: 400 }
    )
  }

  // Fetch post + author + wall + memberships
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: {
      author: {
        select: {
          id: true,
          userId: true
        }
      },
      wall: {
        include: {
          members : {
            where: { userId },
            select: { role: true }
          }
        }
      }
    }
  })

  if (!post) {
    return NextResponse.json(
      { message: "Post not found" },
      { status: 404 }
    )
  }

  // Fetch user's global role
  const profile = await prisma.userProfile.findFirst({
    where: { userId },
    select: { role: true }
  })

  if (!profile) {
    return NextResponse.json(
      { message: "Profile not found" },
      { status: 403 }
    )
  }

  const isAuthor = post.authorId === userId
  const isGlobalAdmin = profile.role === Role.ADMIN

  const wallMembership = post.wall.members[0] // either 0 or 1 because filtered by userId

  const isWallModeratorOrOwner =
    wallMembership &&
    (wallMembership.role === WallRole.MODERATOR ||
      wallMembership.role === WallRole.OWNER)

  const canEdit = isAuthor || isGlobalAdmin || isWallModeratorOrOwner

  if (!canEdit) {
    return NextResponse.json(
      { message: "Forbidden" },
      { status: 403 }
    )
  }

  // Only allow safe fields to be updated
  const updatedPost = await prisma.post.update({
    where: { id: postId },
    data: {
      title: changes.title,
      content: changes.content,
      published: changes.published
    }
  })

  return NextResponse.json({ post: updatedPost })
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

  // Fetch post + author + wall + memberships
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: {
      author: {
        select: {
          userId: true
        }
      },
      wall: {
        include: {
          members: {
            where: { userId },
            select: { role: true }
          }
        }
      }
    }
  })

  if (!post) {
    return NextResponse.json(
      { message: "Post not found" },
      { status: 404 }
    )
  }

  // Fetch user's global role
  const profile = await prisma.userProfile.findFirst({
    where: { userId },
    select: { role: true }
  })

  if (!profile) {
    return NextResponse.json(
      { message: "Profile not found" },
      { status: 403 }
    )
  }

  const isAuthor = post.authorId === userId
  const isGlobalAdmin = profile.role === Role.ADMIN

  const wallMembership = post.wall.members[0] // either 0 or 1 because filtered by userId

  const isWallModeratorOrOwner =
    wallMembership &&
    (wallMembership.role === WallRole.MODERATOR ||
      wallMembership.role === WallRole.OWNER)

  const canDelete = isAuthor || isGlobalAdmin || isWallModeratorOrOwner

  if (!canDelete) {
    return NextResponse.json(
      { message: "Forbidden" },
      { status: 403 }
    )
  }

  // Delete the post (cascades will clean likes/comments if schema is set up right)
  
  await prisma.post.delete({
    where: { id: postId }
  })

  return NextResponse.json({ success: true })
}