"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { useStore } from "@/lib/store"

export function AddUpdateModal() {
  const {
    isAddUpdateOpen,
    closeAddUpdate,
    createUpdate,
    isLoading,
    projects,
    quickUpdateProjectId,
    selectedProject,
  } = useStore()

  const [formData, setFormData] = useState({
    projectId: "",
    content: "",
    author: "",
  })

  // Set the project ID when modal opens
  useEffect(() => {
    if (isAddUpdateOpen) {
      const projectId = quickUpdateProjectId || selectedProject?.id || projects[0]?.id || ""
      setFormData(prev => ({ ...prev, projectId }))
    }
  }, [isAddUpdateOpen, quickUpdateProjectId, selectedProject, projects])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    await createUpdate({
      projectId: formData.projectId,
      content: formData.content,
      author: formData.author,
    })

    // Reset form
    setFormData({
      projectId: "",
      content: "",
      author: "",
    })
  }

  const showProjectSelector = !quickUpdateProjectId && !selectedProject

  return (
    <Dialog open={isAddUpdateOpen} onOpenChange={closeAddUpdate}>
      <DialogContent onClose={closeAddUpdate} className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Update</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {showProjectSelector && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Project *
              </label>
              <Select
                value={formData.projectId}
                onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                required
              >
                <option value="">Select a project</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </Select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Update Content *
            </label>
            <Textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="What's the latest update on this project?"
              rows={4}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Author *
            </label>
            <Input
              value={formData.author}
              onChange={(e) => setFormData({ ...formData, author: e.target.value })}
              placeholder="Your name"
              required
            />
          </div>

          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={closeAddUpdate}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || !formData.projectId}>
              {isLoading ? "Adding..." : "Add Update"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
