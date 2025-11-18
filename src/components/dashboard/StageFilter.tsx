"use client"

import { Select } from "@/components/ui/select"
import { useStore } from "@/lib/store"
import { ProjectStage, STAGE_CONFIG } from "@/types"

export function StageFilter() {
  const { stageFilter, setStageFilter } = useStore()

  return (
    <div className="flex items-center gap-2">
      <label className="text-sm font-medium text-gray-700">Filter by stage:</label>
      <Select
        value={stageFilter}
        onChange={(e) => setStageFilter(e.target.value as ProjectStage | 'all')}
        className="w-40"
      >
        <option value="all">All Stages</option>
        {Object.entries(STAGE_CONFIG).map(([key, config]) => (
          <option key={key} value={key}>
            {config.label}
          </option>
        ))}
      </Select>
    </div>
  )
}
