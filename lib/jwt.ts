import { SignJWT } from "jose"

const JWT_ALG = "HS256"
const JWT_EXP = "7d"

const rawSecret = process.env.JWT_SECRET

if (!rawSecret) {
  throw new Error("JWT_SECRET is not set")
}

const secret = new TextEncoder().encode(rawSecret)


export async function createJWT(userId: string) {
  return await new SignJWT({})
    .setProtectedHeader({ alg: JWT_ALG })
    .setSubject(userId)        // sub = userId
    .setIssuedAt()             // iat
    .setExpirationTime(JWT_EXP)
    .sign(secret)
}
