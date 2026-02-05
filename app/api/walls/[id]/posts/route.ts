import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { optionalAuth, requireAuth } from "@/lib/auth"

// GET    /api/walls/[id]/posts       (public, optionalAuth)
// POST   /api/walls/[id]/posts       (requireAuth)

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const wallId = params.id
  if (!wallId) {
    return NextResponse.json({ message: "Wall ID required" }, { status: 400 })
  }

  const auth = await optionalAuth()
  const userId = auth?.userId ?? null

  const { searchParams } = req.nextUrl

  const sort = (searchParams.get("sort") ?? "latest").toLowerCase()
  const limit = Math.min(Number(searchParams.get("limit") ?? 10), 50)
  const offset = Number(searchParams.get("offset") ?? 0)

  let orderBy: any = { createdAt: "desc" }

  if (sort === "oldest") {
    orderBy = { createdAt: "asc" }
  } else if (sort === "top") {
    orderBy = { likes: { _count: "desc" } }
  }

  // Check membership (only if logged in)
  let isMember = false
  if (userId) {
    const membership = await prisma.wallMember.findUnique({
      where: {
        wallId_userId: {
          wallId,
          userId
        }
      },
      select: { id: true }
    })
    isMember = !!membership
  }

  const posts = await prisma.post.findMany({
    where: { wallId, published: true },
    orderBy,
    skip: offset,
    take: limit,
    include: {
      author: {
        select: {
          id: true,
          name: true,
          avatarUrl: true
        }
      },
      _count: {
        select: {
          likes: true,
          comments: true
        }
      },
      likes: userId
        ? {
            where: { userId },
            select: { id: true }
          }
        : false
    }
  })

  const result = posts.map((post) => ({
    id: post.id,
    title: post.title,
    content: post.content,
    author: post.author,
    createdAt: post.createdAt,
    likesCount: post._count.likes,
    commentsCount: post._count.comments,
    likedByMe: userId ? post.likes.length > 0 : false
  }))

  return NextResponse.json({
    posts: result,
    isMember,
    pagination: {
      limit,
      offset,
      hasMore: posts.length === limit
    }
  })
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { userId } = await requireAuth()
  const wallId = params.id

  if (!wallId) {
    return NextResponse.json({ message: "Wall ID required" }, { status: 400 })
  }

  const body = await req.json()
  const { title, content } = body

  if (!title || typeof title !== "string") {
    return NextResponse.json({ message: "Title is required" }, { status: 400 })
  }

  // Check membership
  const membership = await prisma.wallMember.findUnique({
    where: {
      wallId_userId: {
        wallId,
        userId
      }
    },
    select: { id: true }
  })

  if (!membership) {
    return NextResponse.json(
      { message: "You must be a member of this wall to post" },
      { status: 403 }
    )
  }

  // Get user's profile id (authorId)
  const profile = await prisma.userProfile.findFirst({
    where: { userId },
    select: { id: true }
  })

  if (!profile) {
    return NextResponse.json(
      { message: "Profile not found" },
      { status: 403 }
    )
  }

  const post = await prisma.post.create({
    data: {
      wallId,
      authorId: profile.id,
      title,
      content: content ?? null,
      published: true
    }
  })

  return NextResponse.json({ post }, { status: 201 })
}
