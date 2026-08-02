"use client"

import * as React from "react"
import { Bell, Search, Menu } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function TopNavigation() {
  return (
    <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-[var(--header-border)] bg-[var(--header-bg)] backdrop-blur-md px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
      <button type="button" className="-m-2.5 p-2.5 text-slate-700 lg:hidden">
        <span className="sr-only">Open sidebar</span>
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>

      <div className="h-6 w-px bg-slate-200 lg:hidden" aria-hidden="true" />

      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <form className="relative flex flex-1" action="#" method="GET">
          <label htmlFor="search-field" className="sr-only">
            Search
          </label>
          <div className="relative w-full max-w-md flex items-center">
            <Search
              className="pointer-events-none absolute inset-y-0 left-0 h-full w-5 text-slate-400 ml-3"
              aria-hidden="true"
            />
            <input
              id="search-field"
              className="block h-10 w-full rounded-md border-0 bg-slate-100/50 dark:bg-slate-800/50 py-1.5 pl-10 pr-3 text-[var(--foreground)] placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-[var(--accent-primary)] focus:outline-none sm:text-sm sm:leading-6 transition-all"
              placeholder="Search courses, assignments..."
              type="search"
              name="search"
            />
          </div>
        </form>
        <div className="flex items-center gap-x-4 lg:gap-x-6">
          <button type="button" className="-m-2.5 p-2.5 text-slate-400 hover:text-slate-500 transition-colors relative">
            <span className="sr-only">View notifications</span>
            <Bell className="h-6 w-6" aria-hidden="true" />
            <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-[var(--header-bg)]" />
          </button>

          <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-slate-200 dark:lg:bg-slate-700" aria-hidden="true" />

          <div className="flex items-center gap-x-4 cursor-pointer hover:opacity-80 transition-opacity">
            <Avatar className="h-9 w-9 border border-slate-200 dark:border-slate-700">
              <AvatarImage src="https://github.com/shadcn.png" alt="User" />
              <AvatarFallback>MS</AvatarFallback>
            </Avatar>
            <span className="hidden lg:flex lg:flex-col lg:items-start text-sm leading-none">
              <span className="font-semibold text-[var(--foreground)]">Manikanta Sai</span>
              <span className="text-xs text-slate-500 mt-1">Premium Student</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
