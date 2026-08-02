"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, CheckCircle2, Circle } from "lucide-react"

const assignments = [
  {
    id: 1,
    title: "React Hooks Deep Dive",
    course: "Advanced Frontend Architecture",
    dueDate: "Today, 11:59 PM",
    status: "pending",
  },
  {
    id: 2,
    title: "System Design Module 1",
    course: "Enterprise Engineering",
    dueDate: "Tomorrow, 5:00 PM",
    status: "pending",
  },
  {
    id: 3,
    title: "TypeScript Generics Quiz",
    course: "TypeScript Mastery",
    dueDate: "Yesterday",
    status: "completed",
  }
]

export function AssignmentsWidget() {
  return (
    <Card className="h-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold">Upcoming Assignments</CardTitle>
          <Badge variant="outline" className="text-xs">3 Due Soon</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {assignments.map((assignment) => (
            <div 
              key={assignment.id}
              className="flex items-start gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-800 group cursor-pointer"
            >
              <div className="mt-0.5 shrink-0">
                {assignment.status === 'completed' ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-300 group-hover:text-[var(--accent-primary)] transition-colors" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold truncate ${assignment.status === 'completed' ? 'text-slate-400 line-through' : 'text-[var(--foreground)]'}`}>
                  {assignment.title}
                </p>
                <p className="text-xs text-slate-500 truncate mt-0.5">{assignment.course}</p>
                <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  <span className={assignment.dueDate.includes('Today') ? 'text-amber-600 dark:text-amber-500' : ''}>
                    {assignment.dueDate}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
