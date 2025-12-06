import { getPosts, isNotionSetup } from "@/lib/notion"
import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const posts = await getPosts()
    const notionConfigured = isNotionSetup()

    return NextResponse.json({
      posts,
      notionConfigured,
      lastUpdated: new Date().toISOString(),
    })
  } catch (error) {
    console.error("[v0] API error:", error)
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 })
  }
}
