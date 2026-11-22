import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Play } from 'lucide-react'

interface PreviewSurfaceProps {
  /** CSS colors for the host surfaces the preview is drawn on, usually var() references. */
  surfaceColor: string
  panelColor: string
  textColor: string
  borderColor: string
}

interface StatePreviewProps extends PreviewSurfaceProps {
  hoverColor: string
  activeColor: string
  accentColor: string
}

interface ElevationPreviewProps extends PreviewSurfaceProps {
  shadow: string
  shadowHeavy: string
}

interface MotionPreviewProps extends PreviewSurfaceProps {
  duration: string
  distance: string
  shadow: string
}

type PreviewProperties = CSSProperties & Record<`--te-preview-${string}`, string>

function getSurfaceProperties({ surfaceColor, panelColor, textColor, borderColor }: PreviewSurfaceProps): PreviewProperties {
  return {
    '--te-preview-surface': surfaceColor,
    '--te-preview-panel': panelColor,
    '--te-preview-text': textColor,
    '--te-preview-border': borderColor,
  }
}

/** The host's state tokens drawn on the host's own surface, inside a fixed frame. */
export function StatePreview({ hoverColor, activeColor, accentColor, ...surface }: StatePreviewProps) {
  const previewStyle: PreviewProperties = {
    ...getSurfaceProperties(surface),
    '--te-preview-hover': hoverColor,
    '--te-preview-active': activeColor,
    '--te-preview-accent': accentColor,
  }

  return (
    <div className="te-group">
      <div className="te-group-header">
        <span className="te-group-label">Preview</span>
      </div>
      <div className="te-canvas" style={previewStyle}>
        <div className="te-state-grid">
          <div className="te-state">Default</div>
          <div className="te-state te-state--hover">Hover</div>
          <div className="te-state te-state--active">Active</div>
          <div className="te-state te-state--focus">Focus</div>
          <div className="te-state te-state--selected">Selected</div>
          <div className="te-state te-state--disabled">Disabled</div>
        </div>
      </div>
    </div>
  )
}

/** Two cards on the host surface, so a shadow color is judged as a shadow. */
export function ElevationPreview({ shadow, shadowHeavy, ...surface }: ElevationPreviewProps) {
  const previewStyle: PreviewProperties = {
    ...getSurfaceProperties(surface),
    '--te-preview-shadow': shadow,
    '--te-preview-shadow-heavy': shadowHeavy,
  }

  return (
    <div className="te-group">
      <div className="te-group-header">
        <span className="te-group-label">Preview</span>
      </div>
      <div className="te-canvas te-elevation-grid" style={previewStyle}>
        <div className="te-elevation-card te-elevation-card--ambient">Ambient</div>
        <div className="te-elevation-card te-elevation-card--heavy">Heavy</div>
      </div>
    </div>
  )
}

export function MotionPreview({ duration, distance, shadow, ...surface }: MotionPreviewProps) {
  const [replayKey, setReplayKey] = useState(0)
  const isFirstRender = useRef(true)
  const previewStyle: PreviewProperties = {
    ...getSurfaceProperties(surface),
    '--te-preview-duration': duration,
    '--te-preview-distance': distance,
    '--te-preview-shadow': shadow,
  }

  // Replay shortly after a timing or distance change, so dragging a slider shows its effect.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const timeout = window.setTimeout(() => setReplayKey((currentKey) => currentKey + 1), 220)
    return () => window.clearTimeout(timeout)
  }, [duration, distance])

  return (
    <div className="te-group">
      <div className="te-group-header">
        <span className="te-group-label">Preview</span>
        <button
          type="button"
          className="te-text-button"
          onClick={() => setReplayKey((currentKey) => currentKey + 1)}
        >
          <Play aria-hidden="true" />
          Replay
        </button>
      </div>
      <div className="te-canvas te-motion-stage" style={previewStyle}>
        <div key={replayKey} className="te-motion-card">Preview surface</div>
      </div>
    </div>
  )
}
