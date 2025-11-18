"use client"

import { Plus, MessageSquarePlus, Building2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProjectTable } from "@/components/dashboard/ProjectTable"
import { StageFilter } from "@/components/dashboard/StageFilter"
import { AddProjectModal } from "@/components/modals/AddProjectModal"
import { AddUpdateModal } from "@/components/modals/AddUpdateModal"
import { ProjectDetailModal } from "@/components/modals/ProjectDetailModal"
import { useStore } from "@/lib/store"

export default function Home() {
  const { openAddProject, openAddUpdate } = useStore()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Building2 className="h-6 w-6 text-blue-600" />
              <h1 className="text-xl font-bold text-gray-900">Company Builder OS</h1>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => openAddUpdate()}>
                <MessageSquarePlus className="h-4 w-4 mr-2" />
                Add Update
              </Button>
              <Button onClick={openAddProject}>
                <Plus className="h-4 w-4 mr-2" />
                Add Project
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Controls */}
        <div className="mb-6 flex items-center justify-between">
          <StageFilter />
          <p className="text-sm text-gray-500">
            Drag rows to reorder priority
          </p>
        </div>

        {/* Project Table */}
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <ProjectTable />
        </div>
      </main>

      {/* Modals */}
      <AddProjectModal />
      <AddUpdateModal />
      <ProjectDetailModal />
    </div>
  )
}
