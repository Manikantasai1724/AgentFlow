"use client"

import Image from "next/image"
import { Clock, BookOpen, Star } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { motion } from "framer-motion"

interface CourseCardProps {
  title: string
  category: string
  progress: number
  duration: string
  rating: number
  imageUrl: string
  isPopular?: boolean
}

export function CourseCard({
  title,
  category,
  progress,
  duration,
  rating,
  imageUrl,
  isPopular
}: CourseCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-slate-100 dark:bg-slate-800">
        <Image
          fill
          unoptimized
          src={imageUrl}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {isPopular && (
          <div className="absolute top-3 right-3">
            <Badge variant="warning" className="shadow-sm border border-amber-200/50 backdrop-blur-sm">
              <Star className="mr-1 h-3 w-3 fill-amber-500" /> Popular
            </Badge>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between mb-3">
            <Badge variant="secondary" className="font-medium">
              {category}
            </Badge>
            <div className="flex items-center text-slate-500 text-xs font-medium">
              <Clock className="mr-1 h-3.5 w-3.5" />
              {duration}
            </div>
          </div>

          <h3 className="text-lg font-bold leading-tight text-[var(--foreground)] mb-2 group-hover:text-[var(--accent-primary)] transition-colors">
            {title}
          </h3>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-medium mb-2">
            <span className="text-slate-500">Progress</span>
            <span className="text-[var(--accent-primary)]">{progress}%</span>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>
      </div>
    </motion.div>
  )
}
