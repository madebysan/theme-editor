import { useState, type CSSProperties } from 'react'
import { Play } from 'lucide-react'

interface StatePreviewProps {
  hoverColor: string
  activeColor: string
  accentColor: string
}

interface MotionPreviewProps {
  duration: string
  distance: string
  shadow: string
}

type PreviewProperties = CSSProperties & Record<`--preview-${string}`, string>

export function StatePreview({ hoverColor, activeColor, accentColor }: StatePreviewProps) {
  const previewStyle: PreviewProperties = {
    '--preview-hover': hoverColor,
    '--preview-active': activeColor,
    '--preview-accent': accentColor,
  }

  return (
    <div className="mt-3 border-t border-border/50 pt-2">
      <div className="mb-1.5 text-xs font-medium text-muted-foreground">State preview</div>
      <div className="grid grid-cols-3 gap-1.5" style={previewStyle}>
        <div className="theme-state-preview">Default</div>
        <div className="theme-state-preview theme-state-preview-hover">Hover</div>
        <div className="theme-state-preview theme-state-preview-active">Active</div>
        <div className="theme-state-preview theme-state-preview-focus">Focus</div>
        <div className="theme-state-preview theme-state-preview-selected">Selected</div>
        <div className="theme-state-preview opacity-30">Disabled</div>
      </div>
    </div>
  )
}

export function MotionPreview({ duration, distance, shadow }: MotionPreviewProps) {
  const [replayKey, setReplayKey] = useState(0)
  const previewStyle: PreviewProperties = {
    '--preview-duration': duration,
    '--preview-distance': distance,
    '--preview-shadow': shadow,
  }

  return (
    <div className="mt-3 border-t border-border/50 pt-2">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">Motion preview</span>
        <button
          type="button"
          onClick={() => setReplayKey((currentKey) => currentKey + 1)}
          className="flex min-h-7 items-center gap-1 px-1.5 text-[10px] text-muted-foreground transition-colors hover:text-primary"
        >
          <Play className="h-3.5 w-3.5" />
          Replay
        </button>
      </div>
      <div className="h-16 overflow-hidden rounded-md border border-border bg-secondary/40 p-2" style={previewStyle}>
        <div key={replayKey} className="theme-motion-preview rounded-md border border-border bg-popover px-3 py-2 text-xs text-foreground">
          Preview surface
        </div>
      </div>
    </div>
  )
}
