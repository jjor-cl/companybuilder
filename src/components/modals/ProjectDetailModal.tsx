"use client"

import { useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { StageBadge } from "@/components/dashboard/StageBadge"
import { useStore } from "@/lib/store"
import { format, formatDistanceToNow } from "date-fns"
import { Calendar, User, MessageSquare, Clock } from "lucide-react"

export function ProjectDetailModal() {
  const {
    isProjectDetailOpen,
    closeProjectDetail,
    selectedProject,
    selectedProjectUpdates,
    fetchProjectUpdates,
    openAddUpdate,
  } = useStore()

  useEffect(() => {
    if (selectedProject && isProjectDetailOpen) {
      fetchProjectUpdates(selectedProject.id)
    }
  }, [selectedProject, isProjectDetailOpen, fetchProjectUpdates])

  if (!selectedProject) return null

  return (
    <Dialog open={isProjectDetailOpen} onOpenChange={closeProjectDetail}>
      <DialogContent onClose={closeProjectDetail} className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-xl">{selectedProject.name}</DialogTitle>
              {selectedProject.description && (
                <p className="text-sm text-gray-500 mt-1">{selectedProject.description}</p>
              )}
            </div>
            <StageBadge stage={selectedProject.stage} />
          </div>
        </DialogHeader>

        {/* Project Info */}
        <div className="grid grid-cols-2 gap-4 mt-4 p-4 bg-gray-50 rounded-lg">
          {selectedProject.deadline && (
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span className="text-gray-600">Deadline:</span>
              <span className="font-medium">
                {format(new Date(selectedProject.deadline), "MMM d, yyyy")}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">Responsible:</span>
            <span className="font-medium">{selectedProject.deadlineResponsible}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">Created:</span>
            <span className="font-medium">
              {format(new Date(selectedProject.createdAt), "MMM d, yyyy")}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MessageSquare className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">Updates:</span>
            <span className="font-medium">{selectedProjectUpdates.length}</span>
          </div>
        </div>

        {/* Add Update Button */}
        <div className="mt-4">
          <Button onClick={() => openAddUpdate(selectedProject.id)} className="w-full">
            <MessageSquare className="h-4 w-4 mr-2" />
            Add New Update
          </Button>
        </div>

        {/* Timeline */}
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Project Timeline</h3>

          {selectedProjectUpdates.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">
              No updates yet. Add your first update to track progress.
            </p>
          ) : (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />

              {/* Timeline items */}
              <div className="space-y-4">
                {selectedProjectUpdates.map((update, index) => (
                  <div key={update.id} className="relative pl-10">
                    {/* Timeline dot */}
                    <div className="absolute left-2.5 top-1.5 h-3 w-3 rounded-full bg-blue-500 ring-4 ring-white" />

                    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-900">
                          {update.author}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDistanceToNow(new Date(update.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {update.content}
                      </p>
                      <div className="mt-2 text-xs text-gray-400">
                        {format(new Date(update.createdAt), "MMM d, yyyy 'at' h:mm a")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
