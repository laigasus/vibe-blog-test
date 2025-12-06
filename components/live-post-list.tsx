"use client"

import { useState } from "react"
import useSWR from "swr"
import { PostList } from "./post-list"
import type { Post } from "@/lib/notion"
import { RefreshCw, ChevronLeft, ChevronRight } from "lucide-react"

interface PostsResponse {
  posts: Post[]
  notionConfigured: boolean
  lastUpdated: string
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

interface LivePostListProps {
  initialPosts: Post[]
  initialConfigured: boolean
}

const POSTS_PER_PAGE = 6

export function LivePostList({ initialPosts, initialConfigured }: LivePostListProps) {
  const [currentPage, setCurrentPage] = useState(1)

  const { data, isValidating, mutate } = useSWR<PostsResponse>("/api/posts", fetcher, {
    refreshInterval: 60000,
    fallbackData: {
      posts: initialPosts,
      notionConfigured: initialConfigured,
      lastUpdated: new Date().toISOString(),
    },
    revalidateOnFocus: true,
  })

  const allPosts = data?.posts ?? initialPosts
  const lastUpdated = data?.lastUpdated

  const totalPages = Math.ceil(allPosts.length / POSTS_PER_PAGE)
  const startIndex = (currentPage - 1) * POSTS_PER_PAGE
  const paginatedPosts = allPosts.slice(startIndex, startIndex + POSTS_PER_PAGE)

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {isValidating && <RefreshCw className="h-4 w-4 animate-spin" />}
          {lastUpdated && <span>마지막 동기화: {new Date(lastUpdated).toLocaleTimeString("ko-KR")}</span>}
          <span className="text-muted-foreground/60">•</span>
          <span>총 {allPosts.length}개의 글</span>
        </div>
        <button
          onClick={() => mutate()}
          disabled={isValidating}
          className="flex items-center gap-1.5 rounded-md bg-muted px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isValidating ? "animate-spin" : ""}`} />
          새로고침
        </button>
      </div>

      <PostList posts={paginatedPosts} />

      {totalPages > 1 && (
        <div className="mt-12 flex items-center justify-center gap-2">
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="이전 페이지"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => goToPage(page)}
                className={`flex h-10 w-10 items-center justify-center rounded-md text-sm font-medium transition-colors ${
                  currentPage === page
                    ? "bg-foreground text-background"
                    : "border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="다음 페이지"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  )
}
