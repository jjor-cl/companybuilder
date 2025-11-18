"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, Calendar, MessageSquare, Trash2 } from "lucide-react"
import { format, formatDistanceToNow } from "date-fns"
import { Button } from "@/components/ui/button"
import { StageBadge } from "./StageBadge"
import { useStore } from "@/lib/store"
import { Project, ProjectUpdate } from "@/types"
import { cn } from "@/lib/utils"

interface ProjectWithUpdate extends Project {
  latestUpdate: ProjectUpdate | null
  updateCount: number
}

interface ProjectRowProps {
  project: ProjectWithUpdate
}

export function ProjectRow({ project }: ProjectRowProps) {
  const { openProjectDetail, openAddUpdate, deleteProject } = useStore()

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: project.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const isDeadlineNear = project.deadline &&
    new Date(project.deadline) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

  const isRecentUpdate = project.latestUpdate &&
    new Date(project.latestUpdate.createdAt) >= new Date(Date.now() - 24 * 60 * 60 * 1000)

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={cn(
        "border-b hover:bg-gray-50 transition-colors",
        isDragging && "opacity-50 bg-gray-100"
      )}
    >
      <td className="px-4 py-3 w-10">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 rounded"
        >
          <GripVertical className="h-4 w-4 text-gray-400" />
        </button>
      </td>
      <td className="px-4 py-3">
        <button
          onClick={() => openProjectDetail(project)}
          className="font-medium text-gray-900 hover:text-blue-600 transition-colors text-left"
        >
          {project.name}
        </button>
        {project.description && (
          <p className="text-sm text-gray-500 truncate max-w-xs mt-0.5">
            {project.description}
          </p>
        )}
      </td>
      <td className="px-4 py-3">
        <StageBadge stage={project.stage} />
      </td>
      <td className="px-4 py-3 max-w-xs">
        {project.latestUpdate ? (
          <div className="flex items-start gap-2">
            {isRecentUpdate && (
              <span className="flex-shrink-0 mt-1 h-2 w-2 rounded-full bg-blue-500" title="New update" />
            )}
            <div className="min-w-0">
              <p className="text-sm text-gray-700 truncate">
                {project.latestUpdate.content}
              </p>
              <p className="text-xs text-gray-500">
                {formatDistanceToNow(new Date(project.latestUpdate.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>
        ) : (
          <span className="text-sm text-gray-400 italic">No updates yet</span>
        )}
      </td>
      <td className="px-4 py-3">
        {project.deadline ? (
          <div className={cn(
            "flex items-center gap-1.5 text-sm",
            isDeadlineNear ? "text-red-600 font-medium" : "text-gray-700"
          )}>
            <Calendar className="h-3.5 w-3.5" />
            {format(new Date(project.deadline), "MMM d, yyyy")}
          </div>
        ) : (
          <span className="text-sm text-gray-400">-</span>
        )}
      </td>
      <td className="px-4 py-3">
        <span className="text-sm text-gray-700">
          {project.deadlineResponsible || "-"}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => openAddUpdate(project.id)}
            title="Add update"
          >
            <MessageSquare className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              if (confirm('Are you sure you want to delete this project?')) {
                deleteProject(project.id)
              }
            }}
            title="Delete project"
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </td>
    </tr>
  )
}
