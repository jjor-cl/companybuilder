import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { ProjectStage, STAGE_CONFIG } from "@/types"

interface StageBadgeProps {
  stage: ProjectStage
}

export function StageBadge({ stage }: StageBadgeProps) {
  const config = STAGE_CONFIG[stage]

  return (
    <Badge
      className={cn(config.bgColor, config.color, "font-medium")}
    >
      {config.label}
    </Badge>
  )
}
