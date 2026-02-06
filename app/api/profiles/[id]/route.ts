import { useParams } from "next/navigation";
import { NextResponse ,NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

// GET    /api/profiles/[id]             (public)
export async function GET(req: NextRequest) {
  const params = useParams()
  const userId = params.id ;
  if (!userId) {
    return NextResponse.json(
      { message: "User ID is required" },
      { status: 400 }
    )
  } 
  // return a profile by USER ID
  prisma.user.findFirst(

  )
  return NextResponse.json({ message: "Not implemented" });
  
}