"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { 
  BookOpen, 
  LayoutDashboard, 
  Target, 
  Award, 
  CalendarDays,
  Settings,
  HelpCircle,
  Menu
} from "lucide-react"

const navigation = [
  { name: 'Dashboard', href: '/learn', icon: LayoutDashboard },
  { name: 'My Courses', href: '/learn/courses', icon: BookOpen },
  { name: 'Assignments', href: '/learn/assignments', icon: Target },
  { name: 'Certificates', href: '/learn/certificates', icon: Award },
  { name: 'Schedule', href: '/learn/schedule', icon: CalendarDays },
]

const secondaryNavigation = [
  { name: 'Settings', href: '/learn/settings', icon: Settings },
  { name: 'Help & Support', href: '/learn/help', icon: HelpCircle },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] px-6 pb-4 pt-6">
        <div className="flex h-8 shrink-0 items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-primary)] text-white">
            <span className="font-bold text-lg leading-none">C</span>
          </div>
          <span className="text-xl font-bold tracking-tight">Portal</span>
        </div>
        
        <nav className="flex flex-1 flex-col mt-8">
          <ul role="list" className="flex flex-1 flex-col gap-y-7">
            <li>
              <div className="text-xs font-semibold leading-6 text-slate-400 uppercase tracking-wider mb-2">Main Menu</div>
              <ul role="list" className="-mx-2 space-y-1">
                {navigation.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className={cn(
                          isActive
                            ? 'bg-[var(--sidebar-active)] text-[var(--sidebar-text-active)]'
                            : 'text-[var(--sidebar-text)] hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-[var(--foreground)]',
                          'group flex gap-x-3 rounded-md p-2.5 text-sm leading-6 font-medium transition-colors'
                        )}
                      >
                        <item.icon
                          className={cn(
                            isActive ? 'text-[var(--sidebar-text-active)]' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300',
                            'h-5 w-5 shrink-0 transition-colors'
                          )}
                          aria-hidden="true"
                        />
                        {item.name}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </li>
            
            <li className="mt-auto">
              <ul role="list" className="-mx-2 space-y-1">
                {secondaryNavigation.map((item) => (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className="group flex gap-x-3 rounded-md p-2.5 text-sm leading-6 font-medium text-[var(--sidebar-text)] hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-[var(--foreground)] transition-colors"
                    >
                      <item.icon
                        className="h-5 w-5 shrink-0 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors"
                        aria-hidden="true"
                      />
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  )
}
