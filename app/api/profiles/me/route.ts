import { NextRequest , NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { optionalAuth ,requireAuth} from "@/lib/auth";

// GET    /api/profiles/me             (optionalAuth)
// PATCH  /api/profiles/me             (requireAuth)
// DELETE /api/profiles/me             (requireAuth) --- IGNORE ---


// PATCH  /api/profiles/me   (requireAuth)

export async function PATCH(req: NextRequest) {
  const { userId } = await requireAuth()

  const body = await req.json()

  const { name, bio, avatarUrl, gender } = body

  // Build update object safely
  const data: any = {}

  if (typeof name === "string") {
    const trimmed = name.trim()
    if (trimmed.length === 0 || trimmed.length > 50) {
      return NextResponse.json(
        { message: "Name must be between 1 and 50 characters" },
        { status: 400 }
      )
    }
    data.name = trimmed
  }

  if (typeof bio === "string") {
    if (bio.length > 500) {
      return NextResponse.json(
        { message: "Bio must be at most 500 characters" },
        { status: 400 }
      )
    }
    data.bio = bio
  }

  if (typeof avatarUrl === "string") {
    // You might want stronger validation later
    data.avatarUrl = avatarUrl
  }

  if (typeof gender === "string") {
    data.gender = gender
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json(
      { message: "No valid fields to update" },
      { status: 400 }
    )
  }

  // Find profile
  const profile = await prisma.userProfile.findFirst({
    where: { userId },
    select: { id: true }
  })

  if (!profile) {
    return NextResponse.json(
      { message: "Profile not found" },
      { status: 404 }
    )
  }

  const updated = await prisma.userProfile.update({
    where: { id: profile.id },
    data,
    select: {
      id: true,
      name: true,
      bio: true,
      avatarUrl: true,
      gender: true,
      updatedAt: true
    }
  })

  return NextResponse.json({ profile: updated })
}
