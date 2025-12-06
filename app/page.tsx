import { getPosts, isNotionSetup } from "@/lib/notion"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { LivePostList } from "@/components/live-post-list"
import { AlertCircle } from "lucide-react"

export const revalidate = 60

export default async function HomePage() {
  const posts = await getPosts()
  const notionConfigured = isNotionSetup()

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {!notionConfigured && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-3">
            <div className="container mx-auto flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              <p className="text-sm text-amber-800">
                <strong>Notion 연동 필요:</strong> 사이드바의 <strong>Vars</strong> 섹션에서{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">NOTION_TOKEN</code>과{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">NOTION_DATABASE_ID</code>를
                설정해주세요.
              </p>
            </div>
          </div>
        )}
        <section className="border-b border-border bg-muted/30 py-20">
          <div className="container mx-auto px-4">
            <h1 className="mb-4 text-balance text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
              생각을 기록하고
              <br />
              <span className="text-muted-foreground">세상과 공유합니다</span>
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Notion으로 작성한 글들이 자동으로 이곳에 게시됩니다. 개발, 디자인, 그리고 일상에 대한 이야기를 나눕니다.
            </p>
          </div>
        </section>
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="mb-10 flex items-center justify-between">
              <h2 className="text-2xl font-bold tracking-tight">최근 글</h2>
              <span className="text-sm text-muted-foreground">{posts.length}개의 글</span>
            </div>
            <LivePostList initialPosts={posts} initialConfigured={notionConfigured} />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
