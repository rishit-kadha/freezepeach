import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { optionalAuth , requireAuth} from "@/lib/auth"

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const postId = params.id
  if (!postId) {
    return NextResponse.json({ message: "Post ID required" }, { status: 400 })
  }

  const { searchParams } = req.nextUrl

  const parentIdParam = searchParams.get("parentId")
  const parentId = parentIdParam === "null" || parentIdParam === null
    ? null
    : parentIdParam

  const limit = Math.min(Number(searchParams.get("limit") ?? 10), 50)
  const cursor = searchParams.get("cursor")

  const comments = await prisma.comment.findMany({
    where: {
      postId,
      parentId
    },
    orderBy: {
      createdAt: "desc"
    },
    take: limit + 1,
    ...(cursor && {
      cursor: { id: cursor },
      skip: 1
    }),
    include: {
      commentor: {
        select: {
          id: true,
          name: true,
          avatarUrl: true
        }
      },
      _count: {
        select: {
          replies: true
        }
      }
    }
  })

  const hasMore = comments.length > limit
  if (hasMore) comments.pop()

  return NextResponse.json({
    comments: comments.map(c => ({
      id: c.id,
      comment: c.comment,
      author: c.commentor,
      createdAt: c.createdAt,
      repliesCount: c._count.replies
    })),
    nextCursor: hasMore ? comments[comments.length - 1].id : null
  })
}


export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { userId } = await requireAuth()
  const postId = params.id

  if (!postId) {
    return NextResponse.json({ message: "Post ID required" }, { status: 400 })
  }

  const body = await req.json()
  const { comment, parentId } = body

  if (!comment || typeof comment !== "string" || comment.trim().length === 0) {
    return NextResponse.json({ message: "Comment is required" }, { status: 400 })
  }

  // Get user profile
  const profile = await prisma.userProfile.findFirst({
    where: { userId },
    select: { id: true }
  })

  if (!profile) {
    return NextResponse.json({ message: "Profile not found" }, { status: 403 })
  }

  // If replying, validate parent belongs to same post
  if (parentId) {
    const parent = await prisma.comment.findUnique({
      where: { id: parentId },
      select: { postId: true }
    })

    if (!parent || parent.postId !== postId) {
      return NextResponse.json(
        { message: "Invalid parent comment" },
        { status: 400 }
      )
    }
  }

  const newComment = await prisma.comment.create({
    data: {
      postId,
      commentorId: profile.id,
      comment: comment.trim(),
      parentId: parentId ?? null
    },
    include: {
      commentor: {
        select: {
          id: true,
          name: true,
          avatarUrl: true
        }
      }
    }
  })

  return NextResponse.json({ comment: newComment }, { status: 201 })
}
