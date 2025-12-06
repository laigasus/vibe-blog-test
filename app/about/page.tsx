import { Header } from "@/components/header"
import { Footer } from "@/components/footer"

export const metadata = {
  title: "소개 | NotionBlog",
  description: "NotionBlog 소개 페이지입니다.",
}

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-20">
          <div className="mx-auto max-w-2xl">
            <h1 className="mb-6 text-4xl font-bold tracking-tight">소개</h1>
            <div className="space-y-6 text-lg leading-relaxed text-muted-foreground">
              <p>NotionBlog는 Notion을 CMS로 활용하여 블로그를 운영할 수 있는 플랫폼입니다.</p>
              <p>
                Notion에서 글을 작성하면 자동으로 이 블로그에 게시됩니다. 복잡한 설정 없이, 익숙한 Notion 환경에서
                콘텐츠를 관리할 수 있습니다.
              </p>
              <h2 className="mt-10 text-2xl font-bold text-foreground">주요 기능</h2>
              <ul className="list-disc space-y-2 pl-6">
                <li>Notion 데이터베이스와 실시간 동기화</li>
                <li>마크다운 및 리치 텍스트 지원</li>
                <li>반응형 디자인</li>
                <li>SEO 최적화</li>
                <li>빠른 페이지 로딩</li>
              </ul>
              <h2 className="mt-10 text-2xl font-bold text-foreground">시작하기</h2>
              <p>Notion에서 데이터베이스를 생성하고, 다음 속성들을 추가해주세요:</p>
              <ul className="list-disc space-y-2 pl-6">
                <li>
                  <strong>Title</strong> (제목) - 글 제목
                </li>
                <li>
                  <strong>Slug</strong> (텍스트) - URL에 사용될 고유 식별자
                </li>
                <li>
                  <strong>Description</strong> (텍스트) - 글 요약
                </li>
                <li>
                  <strong>Date</strong> (날짜) - 게시 날짜
                </li>
                <li>
                  <strong>Tags</strong> (다중 선택) - 태그
                </li>
                <li>
                  <strong>Published</strong> (체크박스) - 게시 여부
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
