import { cookies } from "next/headers"
import { jwtVerify } from "jose"
import { prisma } from "@/lib/prisma"

const secret = new TextEncoder().encode(process.env.JWT_SECRET!)

const Me = async () => {
  const token = (await cookies()).get("auth")?.value

  if (!token) {
    return <div>Not logged in</div>
  }

  try {
    const { payload } = await jwtVerify(token, secret)
    const userId = payload.sub as string

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true
      }
    })

    if (!user) {
      return <div>User not found</div>
    }

    return (
      <section>
        <div>
          <div>Banner</div>
          <div>Profile picture</div>
          <div>User ID: {user.id}</div>
          <div>Email: {user.email}</div>
        </div>
      </section>
    )
  } catch {
    return <div>Invalid session</div>
  }
}

export default Me
