"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { useStore } from "@/lib/store"
import { ProjectStage, STAGE_CONFIG } from "@/types"

export function AddProjectModal() {
  const { isAddProjectOpen, closeAddProject, createProject, isLoading } = useStore()

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    stage: "idea" as ProjectStage,
    deadline: "",
    deadlineResponsible: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    await createProject({
      name: formData.name,
      description: formData.description,
      stage: formData.stage,
      deadline: formData.deadline || null,
      deadlineResponsible: formData.deadlineResponsible,
    })

    // Reset form
    setFormData({
      name: "",
      description: "",
      stage: "idea",
      deadline: "",
      deadlineResponsible: "",
    })
  }

  return (
    <Dialog open={isAddProjectOpen} onOpenChange={closeAddProject}>
      <DialogContent onClose={closeAddProject} className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Project</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Project Name *
            </label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter project name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of the project"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Stage *
            </label>
            <Select
              value={formData.stage}
              onChange={(e) => setFormData({ ...formData, stage: e.target.value as ProjectStage })}
              required
            >
              {Object.entries(STAGE_CONFIG).map(([key, config]) => (
                <option key={key} value={key}>
                  {config.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Key Deadline
            </label>
            <Input
              type="date"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Deadline Responsible *
            </label>
            <Input
              value={formData.deadlineResponsible}
              onChange={(e) => setFormData({ ...formData, deadlineResponsible: e.target.value })}
              placeholder="Person responsible for deadline"
              required
            />
          </div>

          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={closeAddProject}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create Project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
