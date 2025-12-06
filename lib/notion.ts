export interface Post {
  id: string
  title: string
  slug: string
  description: string
  date: string
  tags: string[]
  coverImage: string | null
  published: boolean
}

export interface NotionBlock {
  id: string
  type: string
  content: string
  children?: NotionBlock[]
  url?: string
  caption?: string
  language?: string
  checked?: boolean
}

const mockPosts: Post[] = [
  {
    id: "1",
    title: "Notion 블로그 시작하기",
    slug: "getting-started",
    description: "Notion API를 활용하여 나만의 블로그를 만드는 방법을 알아봅니다.",
    date: new Date().toISOString().split("T")[0],
    tags: ["Notion", "블로그", "튜토리얼"],
    coverImage: null,
    published: true,
  },
  {
    id: "2",
    title: "Next.js와 Notion의 만남",
    slug: "nextjs-notion",
    description: "Next.js의 강력한 기능과 Notion CMS를 결합하여 빠르고 효율적인 블로그를 구축해봅니다.",
    date: new Date(Date.now() - 86400000).toISOString().split("T")[0],
    tags: ["Next.js", "개발"],
    coverImage: null,
    published: true,
  },
  {
    id: "3",
    title: "콘텐츠 관리의 새로운 방법",
    slug: "content-management",
    description: "Notion을 CMS로 활용하면 얻을 수 있는 장점들에 대해 이야기합니다.",
    date: new Date(Date.now() - 172800000).toISOString().split("T")[0],
    tags: ["CMS", "생산성"],
    coverImage: null,
    published: true,
  },
]

const mockBlocks: NotionBlock[] = [
  {
    id: "b1",
    type: "paragraph",
    content: "이것은 Notion 연동 전에 표시되는 샘플 콘텐츠입니다.",
  },
  {
    id: "b2",
    type: "heading_2",
    content: "시작하기 전에",
  },
  {
    id: "b3",
    type: "paragraph",
    content:
      "Notion API를 연동하려면 환경 변수를 설정해야 합니다. 사이드바의 Vars 섹션에서 NOTION_TOKEN과 NOTION_DATABASE_ID를 추가해주세요.",
  },
  {
    id: "b4",
    type: "bulleted_list_item",
    content: "NOTION_TOKEN: Notion Integration 토큰",
  },
  {
    id: "b5",
    type: "bulleted_list_item",
    content: "NOTION_DATABASE_ID: Notion 데이터베이스 ID",
  },
  {
    id: "b6",
    type: "callout",
    content: "💡 환경 변수를 설정하면 실제 Notion 데이터가 표시됩니다!",
  },
]

const NOTION_API_BASE = "https://api.notion.com/v1"
const NOTION_VERSION = "2022-06-28"

function getNotionHeaders() {
  return {
    Authorization: `Bearer ${process.env.NOTION_TOKEN}`,
    "Notion-Version": NOTION_VERSION,
    "Content-Type": "application/json",
  }
}

function isNotionConfigured(): boolean {
  const token = process.env.NOTION_TOKEN
  const databaseId = process.env.NOTION_DATABASE_ID
  return !!(token && databaseId && token.trim() !== "" && databaseId.trim() !== "")
}

function getRichTextContent(richText: any[]): string {
  if (!richText || !Array.isArray(richText)) return ""
  return richText.map((text) => text.plain_text || "").join("")
}

export async function getPosts(): Promise<Post[]> {
  if (!isNotionConfigured()) {
    console.log("[v0] Notion not configured, returning mock posts")
    return mockPosts
  }

  try {
    const response = await fetch(`${NOTION_API_BASE}/databases/${process.env.NOTION_DATABASE_ID}/query`, {
      method: "POST",
      headers: getNotionHeaders(),
      body: JSON.stringify({
        sorts: [
          {
            timestamp: "created_time",
            direction: "descending",
          },
        ],
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("[v0] Notion API error:", response.status, errorText)
      return mockPosts
    }

    const data = await response.json()

    console.log("[v0] Notion API returned", data.results?.length, "results")

    if (!data.results || data.results.length === 0) {
      console.log("[v0] No posts found in Notion database")
      return mockPosts
    }

    const posts = data.results.map((page: any) => {
      const properties = page.properties

      console.log("[v0] Page properties keys:", Object.keys(properties))

      const titleProp = properties.Title || properties.Name || properties["제목"] || properties["이름"]
      const title = titleProp?.title ? getRichTextContent(titleProp.title) : "Untitled"

      const slugProp = properties.Slug || properties.slug || properties["슬러그"]
      const slug = slugProp?.rich_text ? getRichTextContent(slugProp.rich_text) : page.id

      const descProp = properties.Description || properties["설명"] || properties["요약"]
      const description = descProp?.rich_text ? getRichTextContent(descProp.rich_text) : ""

      const dateProp = properties.Date || properties["날짜"] || properties.Created
      const date = dateProp?.date?.start || page.created_time?.split("T")[0] || new Date().toISOString().split("T")[0]

      const tagsProp = properties.Tags || properties["태그"]
      const tags = tagsProp?.multi_select ? tagsProp.multi_select.map((tag: any) => tag.name) : []

      let coverImage = null
      if (page.cover) {
        if (page.cover.type === "external") {
          coverImage = page.cover.external.url
        } else if (page.cover.type === "file") {
          coverImage = page.cover.file.url
        }
      }

      const publishedProp = properties.Published || properties["공개"]
      const published = publishedProp?.checkbox !== undefined ? publishedProp.checkbox : true

      console.log("[v0] Parsed post:", { title, slug, published })

      return {
        id: page.id,
        title,
        slug,
        description,
        date,
        tags,
        coverImage,
        published,
      }
    })

    console.log("[v0] Total posts after parsing:", posts.length)
    return posts
  } catch (error) {
    console.error("[v0] Error fetching posts:", error)
    return mockPosts
  }
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  if (!isNotionConfigured()) {
    return mockPosts.find((post) => post.slug === slug) || null
  }

  try {
    const isUUID =
      /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i.test(slug) || /^[0-9a-f]{32}$/i.test(slug)

    if (isUUID) {
      const pageId = slug.replace(/-/g, "")
      const formattedId = `${pageId.slice(0, 8)}-${pageId.slice(8, 12)}-${pageId.slice(12, 16)}-${pageId.slice(16, 20)}-${pageId.slice(20)}`

      const response = await fetch(`${NOTION_API_BASE}/pages/${formattedId}`, {
        method: "GET",
        headers: getNotionHeaders(),
      })

      if (response.ok) {
        const page = await response.json()
        const properties = page.properties

        const titleProp = properties.Title || properties.Name || properties["제목"] || properties["이름"]
        const title = titleProp?.title ? getRichTextContent(titleProp.title) : "Untitled"

        const descProp = properties.Description || properties["설명"] || properties["요약"]
        const description = descProp?.rich_text ? getRichTextContent(descProp.rich_text) : ""

        const dateProp = properties.Date || properties["날짜"] || properties.Created
        const date = dateProp?.date?.start || page.created_time?.split("T")[0] || new Date().toISOString().split("T")[0]

        const tagsProp = properties.Tags || properties["태그"]
        const tags = tagsProp?.multi_select ? tagsProp.multi_select.map((tag: any) => tag.name) : []

        let coverImage = null
        if (page.cover) {
          if (page.cover.type === "external") {
            coverImage = page.cover.external.url
          } else if (page.cover.type === "file") {
            coverImage = page.cover.file.url
          }
        }

        return {
          id: page.id,
          title,
          slug,
          description,
          date,
          tags,
          coverImage,
          published: true,
        }
      }
    }

    const response = await fetch(`${NOTION_API_BASE}/databases/${process.env.NOTION_DATABASE_ID}/query`, {
      method: "POST",
      headers: getNotionHeaders(),
      body: JSON.stringify({}),
    })

    if (!response.ok) {
      console.error("[v0] Notion API error:", response.status)
      return mockPosts.find((post) => post.slug === slug) || null
    }

    const data = await response.json()

    const matchedPage = data.results?.find((page: any) => {
      const slugProp = page.properties.Slug || page.properties.slug || page.properties["슬러그"]
      const pageSlug = slugProp?.rich_text ? getRichTextContent(slugProp.rich_text) : page.id
      return pageSlug === slug || page.id === slug || page.id.replace(/-/g, "") === slug
    })

    if (!matchedPage) {
      return mockPosts.find((post) => post.slug === slug) || null
    }

    const page = matchedPage
    const properties = page.properties

    const titleProp = properties.Title || properties.Name || properties["제목"] || properties["이름"]
    const title = titleProp?.title ? getRichTextContent(titleProp.title) : "Untitled"

    const slugValue = properties.Slug?.rich_text ? getRichTextContent(properties.Slug.rich_text) : page.id

    const descProp = properties.Description || properties["설명"] || properties["요약"]
    const description = descProp?.rich_text ? getRichTextContent(descProp.rich_text) : ""

    const dateProp = properties.Date || properties["날짜"] || properties.Created
    const date = dateProp?.date?.start || page.created_time?.split("T")[0] || new Date().toISOString().split("T")[0]

    const tagsProp = properties.Tags || properties["태그"]
    const tags = tagsProp?.multi_select ? tagsProp.multi_select.map((tag: any) => tag.name) : []

    let coverImage = null
    if (page.cover) {
      if (page.cover.type === "external") {
        coverImage = page.cover.external.url
      } else if (page.cover.type === "file") {
        coverImage = page.cover.file.url
      }
    }

    return {
      id: page.id,
      title,
      slug: slugValue,
      description,
      date,
      tags,
      coverImage,
      published: true,
    }
  } catch (error) {
    console.error("[v0] Error fetching post:", error)
    return mockPosts.find((post) => post.slug === slug) || null
  }
}

export async function getPageContent(pageId: string): Promise<NotionBlock[]> {
  if (!isNotionConfigured()) {
    return mockBlocks
  }

  try {
    const response = await fetch(`${NOTION_API_BASE}/blocks/${pageId}/children?page_size=100`, {
      method: "GET",
      headers: getNotionHeaders(),
    })

    if (!response.ok) {
      console.error("[v0] Notion API error:", response.status)
      return mockBlocks
    }

    const data = await response.json()

    if (!data.results || data.results.length === 0) {
      return mockBlocks
    }

    const processedBlocks: NotionBlock[] = []

    for (const block of data.results) {
      const processedBlock = await processBlock(block)
      if (processedBlock) {
        processedBlocks.push(processedBlock)
      }
    }

    return processedBlocks.length > 0 ? processedBlocks : mockBlocks
  } catch (error) {
    console.error("[v0] Error fetching page content:", error)
    return mockBlocks
  }
}

async function processBlock(block: any): Promise<NotionBlock | null> {
  const baseBlock: NotionBlock = {
    id: block.id,
    type: block.type,
    content: "",
  }

  const blockData = block[block.type]
  if (!blockData) return null

  switch (block.type) {
    case "paragraph":
      baseBlock.content = getRichTextContent(blockData.rich_text)
      break
    case "heading_1":
      baseBlock.content = getRichTextContent(blockData.rich_text)
      break
    case "heading_2":
      baseBlock.content = getRichTextContent(blockData.rich_text)
      break
    case "heading_3":
      baseBlock.content = getRichTextContent(blockData.rich_text)
      break
    case "bulleted_list_item":
      baseBlock.content = getRichTextContent(blockData.rich_text)
      break
    case "numbered_list_item":
      baseBlock.content = getRichTextContent(blockData.rich_text)
      break
    case "quote":
      baseBlock.content = getRichTextContent(blockData.rich_text)
      break
    case "code":
      baseBlock.content = getRichTextContent(blockData.rich_text)
      baseBlock.language = blockData.language
      break
    case "image":
      if (blockData.type === "external") {
        baseBlock.url = blockData.external?.url
      } else if (blockData.type === "file") {
        baseBlock.url = blockData.file?.url
      }
      baseBlock.caption = getRichTextContent(blockData.caption || [])
      break
    case "divider":
      break
    case "callout":
      baseBlock.content = getRichTextContent(blockData.rich_text)
      break
    case "to_do":
      baseBlock.content = getRichTextContent(blockData.rich_text)
      baseBlock.checked = blockData.checked
      break
    default:
      return null
  }

  if (block.has_children && isNotionConfigured()) {
    try {
      const childResponse = await fetch(`${NOTION_API_BASE}/blocks/${block.id}/children?page_size=100`, {
        method: "GET",
        headers: getNotionHeaders(),
      })

      if (childResponse.ok) {
        const childData = await childResponse.json()
        baseBlock.children = []
        for (const child of childData.results || []) {
          const processedChild = await processBlock(child)
          if (processedChild) {
            baseBlock.children.push(processedChild)
          }
        }
      }
    } catch (error) {
      console.error("[v0] Error fetching child blocks:", error)
    }
  }

  return baseBlock
}

export function isNotionSetup(): boolean {
  return isNotionConfigured()
}
