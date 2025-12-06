import type { Post } from "@/lib/notion"
import { PostCard } from "./post-card"

interface PostListProps {
  posts: Post[]
}

export function PostList({ posts }: PostListProps) {
  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-4 text-6xl">📝</div>
        <h2 className="mb-2 text-xl font-bold text-foreground">아직 게시글이 없습니다</h2>
        <p className="text-muted-foreground">Notion에서 새로운 글을 작성해보세요!</p>
      </div>
    )
  }

  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  )
}
