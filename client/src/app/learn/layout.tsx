import { Sidebar } from "@/components/layout/Sidebar"
import { TopNavigation } from "@/components/layout/TopNavigation"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Dashboard | Learning Portal",
  description: "Your personalized learning dashboard.",
}

export default function LearnLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="lg:pl-72 flex flex-col min-h-screen">
        <TopNavigation />
        <main className="flex-1 pb-10">
          <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
