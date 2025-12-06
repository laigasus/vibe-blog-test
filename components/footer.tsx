export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground">
              <span className="text-sm font-bold text-background">N</span>
            </div>
            <span className="text-lg font-bold">NotionBlog</span>
          </div>
          <p className="text-sm text-muted-foreground">Powered by Notion API & Next.js</p>
        </div>
        <div className="mt-8 border-t border-border pt-8 text-center">
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} NotionBlog. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
