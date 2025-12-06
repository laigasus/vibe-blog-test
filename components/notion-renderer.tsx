import type { NotionBlock } from "@/lib/notion"
import Image from "next/image"

interface NotionRendererProps {
  blocks: NotionBlock[]
}

export function NotionRenderer({ blocks }: NotionRendererProps) {
  return (
    <div className="notion-content prose prose-lg max-w-none dark:prose-invert">
      {blocks.map((block) => (
        <BlockRenderer key={block.id} block={block} />
      ))}
    </div>
  )
}

function BlockRenderer({ block }: { block: NotionBlock }) {
  switch (block.type) {
    case "paragraph":
      if (!block.content) return <div className="h-4" />
      return <p className="mb-4 leading-relaxed text-foreground/90">{block.content}</p>

    case "heading_1":
      return <h1 className="mb-6 mt-10 text-3xl font-bold tracking-tight text-foreground">{block.content}</h1>

    case "heading_2":
      return <h2 className="mb-4 mt-8 text-2xl font-bold tracking-tight text-foreground">{block.content}</h2>

    case "heading_3":
      return <h3 className="mb-3 mt-6 text-xl font-semibold text-foreground">{block.content}</h3>

    case "bulleted_list_item":
      return (
        <li className="mb-2 ml-6 list-disc text-foreground/90">
          {block.content}
          {block.children && block.children.length > 0 && (
            <ul className="mt-2">
              {block.children.map((child) => (
                <BlockRenderer key={child.id} block={child} />
              ))}
            </ul>
          )}
        </li>
      )

    case "numbered_list_item":
      return (
        <li className="mb-2 ml-6 list-decimal text-foreground/90">
          {block.content}
          {block.children && block.children.length > 0 && (
            <ol className="mt-2">
              {block.children.map((child) => (
                <BlockRenderer key={child.id} block={child} />
              ))}
            </ol>
          )}
        </li>
      )

    case "quote":
      return (
        <blockquote className="my-6 border-l-4 border-foreground/30 pl-4 italic text-foreground/80">
          {block.content}
        </blockquote>
      )

    case "code":
      return (
        <div className="my-6 overflow-hidden rounded-lg bg-muted">
          {block.language && (
            <div className="border-b border-border bg-muted/50 px-4 py-2 text-xs font-medium text-muted-foreground">
              {block.language}
            </div>
          )}
          <pre className="overflow-x-auto p-4">
            <code className="font-mono text-sm text-foreground">{block.content}</code>
          </pre>
        </div>
      )

    case "image":
      if (!block.url) return null
      return (
        <figure className="my-8">
          <div className="relative aspect-video overflow-hidden rounded-lg">
            <Image
              src={block.url || "/placeholder.svg"}
              alt={block.caption || "Blog image"}
              fill
              className="object-cover"
            />
          </div>
          {block.caption && (
            <figcaption className="mt-3 text-center text-sm text-muted-foreground">{block.caption}</figcaption>
          )}
        </figure>
      )

    case "divider":
      return <hr className="my-8 border-border" />

    case "callout":
      return (
        <div className="my-6 rounded-lg bg-muted p-4">
          <p className="text-foreground/90">{block.content}</p>
        </div>
      )

    case "to_do":
      return (
        <div className="mb-2 flex items-center gap-2">
          <input type="checkbox" checked={block.checked} readOnly className="h-4 w-4 rounded border-border" />
          <span className={block.checked ? "text-muted-foreground line-through" : ""}>{block.content}</span>
        </div>
      )

    default:
      return null
  }
}
