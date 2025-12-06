import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { getPostBySlug, getPageContent, getPosts } from "@/lib/notion"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { NotionRenderer } from "@/components/notion-renderer"
import { ArrowLeftIcon, CalendarIcon, ClockIcon } from "lucide-react"

export const revalidate = 60

interface PostPageProps {
  params: Promise<{
    slug: string
  }>
}

export async function generateStaticParams() {
  const posts = await getPosts()
  return posts.map((post) => ({
    slug: post.slug,
  }))
}

export async function generateMetadata({ params }: PostPageProps) {
  const { slug } = await params
  const post = await getPostBySlug(slug)

  if (!post) {
    return {
      title: "포스트를 찾을 수 없습니다",
    }
  }

  return {
    title: `${post.title} | NotionBlog`,
    description: post.description,
  }
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params
  const post = await getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  const blocks = await getPageContent(post.id)

  const formattedDate = new Date(post.date).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  const wordCount = blocks.reduce((acc, block) => {
    return acc + (block.content?.length || 0)
  }, 0)
  const readingTime = Math.max(1, Math.ceil(wordCount / 500))

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <article>
          {post.coverImage && (
            <div className="relative h-[40vh] min-h-[300px] w-full md:h-[50vh]">
              <Image
                src={post.coverImage || "/placeholder.svg"}
                alt={post.title}
                fill
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
            </div>
          )}
          <div className="container mx-auto px-4 py-12">
            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              목록으로 돌아가기
            </Link>

            <header className="mb-12 border-b border-border pb-8">
              <h1 className="mb-4 text-balance text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
                {post.title}
              </h1>
              {post.description && <p className="mb-6 text-lg text-muted-foreground">{post.description}</p>}
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <CalendarIcon className="h-4 w-4" />
                  <time dateTime={post.date}>{formattedDate}</time>
                </div>
                <div className="flex items-center gap-1.5">
                  <ClockIcon className="h-4 w-4" />
                  <span>{readingTime}분 읽기</span>
                </div>
              </div>
              {post.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </header>

            <div className="mx-auto max-w-3xl">
              <NotionRenderer blocks={blocks} />
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  )
}
