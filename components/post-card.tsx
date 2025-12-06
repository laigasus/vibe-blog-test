import Link from "next/link"
import Image from "next/image"
import type { Post } from "@/lib/notion"
import { CalendarIcon, ArrowRightIcon } from "lucide-react"

interface PostCardProps {
  post: Post
}

export function PostCard({ post }: PostCardProps) {
  const formattedDate = new Date(post.date).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  return (
    <Link href={`/posts/${post.slug}`} className="group block">
      <article className="overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:border-foreground/20 hover:shadow-lg">
        {post.coverImage && (
          <div className="relative aspect-[16/9] overflow-hidden">
            <Image
              src={post.coverImage || "/placeholder.svg"}
              alt={post.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        )}
        {!post.coverImage && (
          <div className="flex aspect-[16/9] items-center justify-center bg-muted">
            <span className="text-4xl font-bold text-muted-foreground/30">{post.title.charAt(0)}</span>
          </div>
        )}
        <div className="p-6">
          <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarIcon className="h-3 w-3" />
            <time dateTime={post.date}>{formattedDate}</time>
          </div>
          <h2 className="mb-2 text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-foreground/80">
            {post.title}
          </h2>
          {post.description && (
            <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{post.description}</p>
          )}
          {post.tags.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {post.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          <div className="flex items-center gap-1 text-sm font-medium text-foreground">
            <span>읽기</span>
            <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </div>
      </article>
    </Link>
  )
}
