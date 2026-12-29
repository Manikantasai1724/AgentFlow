"use client"

import { CourseCard } from "@/features/dashboard/components/CourseCard"
import { ProgressWidget } from "@/features/dashboard/components/ProgressWidget"
import { AssignmentsWidget } from "@/features/dashboard/components/AssignmentsWidget"
import { motion } from "framer-motion"

const featuredCourses = [
  {
    id: 1,
    title: "Advanced Frontend Architecture",
    category: "Engineering",
    progress: 35,
    duration: "12h 30m",
    rating: 4.9,
    imageUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2070&auto=format&fit=crop",
    isPopular: true
  },
  {
    id: 2,
    title: "Design Systems with React",
    category: "Design",
    progress: 10,
    duration: "8h 45m",
    rating: 4.8,
    imageUrl: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=2000&auto=format&fit=crop",
    isPopular: false
  },
  {
    id: 3,
    title: "Fullstack Next.js 14",
    category: "Fullstack",
    progress: 80,
    duration: "24h 15m",
    rating: 5.0,
    imageUrl: "https://images.unsplash.com/photo-1618477388954-7852f32655ec?q=80&w=1964&auto=format&fit=crop",
    isPopular: true
  }
]

export default function DashboardPage() {
  return (
    <div className="space-y-8 pb-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
          Welcome back, Manikanta
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          You&apos;ve learned for 12 days straight. Keep up the great work!
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <motion.div 
          className="lg:col-span-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <ProgressWidget />
        </motion.div>
        
        <motion.div 
          className="lg:col-span-1"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <AssignmentsWidget />
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="pt-4"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold tracking-tight text-[var(--foreground)]">Jump back in</h2>
          <button className="text-sm font-medium text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)] transition-colors">
            View all courses
          </button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredCourses.map((course, i) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 + (i * 0.1) }}
            >
              <CourseCard {...course} />
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
