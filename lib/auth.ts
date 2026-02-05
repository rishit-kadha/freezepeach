import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { jwtVerify } from "jose"
import { prisma } from "@/lib/prisma"
import { Role, WallRole } from "../generated/prisma/client"

const secret = new TextEncoder().encode(process.env.JWT_SECRET!)

export type AuthUser = {
  userId: string
}


export async function requireAuth(): Promise<AuthUser> {
  const token = (await cookies()).get("auth")?.value

  if (!token) {
    throw unauthorized()
  }

  try {
    const { payload } = await jwtVerify(token, secret)

    return {
      userId: payload.sub as string
    }
  } catch {
    throw unauthorized()
  }
}

export async function optionalAuth(): Promise<AuthUser | null> {
  const token = (await cookies()).get("auth")?.value
  if (!token) return null

  try {
    const { payload } = await jwtVerify(token, secret)
    return { userId: payload.sub as string }
  } catch {
    return null
  }
}

export async function requireRole(role: Role) {
  const { userId } = await requireAuth()

  const profile = await prisma.userProfile.findFirst({
    where: {
      userId,
      role
    },
    select: { id: true, role: true }
  })

  if (!profile) {
    throw forbidden()
  }

  return profile
}

export async function requireRoleInWall(wallId: string, role: WallRole) {
  const { userId } = await requireAuth()

  const membership = await prisma.wallMember.findUnique({
    where: {
      wallId_userId: {
        wallId,
        userId
      }
    },
    select: { role: true }
  })

  if (!membership) {
    throw forbidden()
  }

  const allowed = roleHierarchyCheck(membership.role, role)

  if (!allowed) {
    throw forbidden()
  }

  return membership
}


function unauthorized() {
  return NextResponse.json(
    { message: "Authentication required" },
    { status: 401 }
  )
}

function forbidden() {
  return NextResponse.json(
    { message: "Forbidden" },
    { status: 403 }
  )
}

function roleHierarchyCheck(actual: WallRole, required: WallRole) {
  const rank: Record<WallRole, number> = {
    OWNER: 3,
    MODERATOR: 2,
    MEMBER: 1
  }

  return rank[actual] >= rank[required]
}

