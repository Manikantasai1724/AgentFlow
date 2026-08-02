"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Trophy, Target, Zap, TrendingUp } from "lucide-react"

export function ProgressWidget() {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-bold flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-500" />
          Learning Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between">
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-4 border border-slate-100 dark:border-slate-800 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800">
            <div className="flex items-center gap-2 text-slate-500 mb-2">
              <Target className="h-4 w-4" />
              <span className="text-xs font-medium uppercase tracking-wider">Current Streak</span>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold text-[var(--foreground)] leading-none">12</span>
              <span className="text-sm font-medium text-slate-500 leading-none mb-0.5">days</span>
            </div>
          </div>
          
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-4 border border-slate-100 dark:border-slate-800 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800">
            <div className="flex items-center gap-2 text-slate-500 mb-2">
              <Zap className="h-4 w-4" />
              <span className="text-xs font-medium uppercase tracking-wider">XP Earned</span>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold text-[var(--foreground)] leading-none">2,450</span>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex justify-between items-end mb-2">
            <div>
              <p className="text-sm font-medium text-slate-500">Weekly Goal</p>
              <p className="text-sm font-bold text-[var(--foreground)] mt-0.5">8 / 10 hours</p>
            </div>
            <div className="flex items-center gap-1 text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded text-xs font-semibold">
              <TrendingUp className="h-3 w-3" /> +15%
            </div>
          </div>
          <Progress value={80} className="h-2 mt-3" />
        </div>
      </CardContent>
    </Card>
  )
}
