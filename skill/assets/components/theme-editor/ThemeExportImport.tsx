import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { ArrowUpRight, Bookmark, Check, History, Upload } from 'lucide-react'

interface ThemeExportImportProps {
  creditsUrl: string
  modifiedCount: number
  exportAsCSS: () => string
  exportAsJSON: () => string
  exportOverridesAsJSON: () => string
  importFromJSON: (json: string) => boolean
  saveSnapshot: () => boolean
  restoreSnapshot: () => boolean
  hasSnapshot: () => boolean
}

type CopyTarget = 'css' | 'changed' | 'full'

interface StatusMessage {
  tone: 'info' | 'error'
  text: string
}

const COPY_ACTIONS: { target: CopyTarget; label: string; copied: string }[] = [
  { target: 'css', label: 'CSS', copied: 'CSS variables copied' },
  { target: 'changed', label: 'Changed JSON', copied: 'Changed tokens copied as JSON' },
  { target: 'full', label: 'Full JSON', copied: 'All tokens copied as JSON' },
]

/** The async clipboard needs a secure context; fall back for plain-http dev hosts. */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Fall through to the selection-based copy.
  }

  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
    document.body.append(area)
    area.select()
    const copied = document.execCommand('copy')
    area.remove()
    return copied
  } catch {
    return false
  }
}

export default function ThemeExportImport({
  creditsUrl,
  modifiedCount,
  exportAsCSS,
  exportAsJSON,
  exportOverridesAsJSON,
  importFromJSON,
  saveSnapshot,
  restoreSnapshot,
  hasSnapshot,
}: ThemeExportImportProps) {
  const [copiedTarget, setCopiedTarget] = useState<CopyTarget | null>(null)
  const [status, setStatus] = useState<StatusMessage | null>(null)
  const [checkpointExists, setCheckpointExists] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const statusTimeout = useRef<ReturnType<typeof setTimeout>>(undefined)
  const copiedTimeout = useRef<ReturnType<typeof setTimeout>>(undefined)

  // localStorage is only readable after mount.
  useEffect(() => {
    setCheckpointExists(hasSnapshot())
  }, [hasSnapshot])

  useEffect(() => () => {
    clearTimeout(statusTimeout.current)
    clearTimeout(copiedTimeout.current)
  }, [])

  const showStatus = (message: StatusMessage) => {
    clearTimeout(statusTimeout.current)
    setStatus(message)
    statusTimeout.current = setTimeout(() => setStatus(null), message.tone === 'error' ? 6000 : 3000)
  }

  const handleCopy = async (target: CopyTarget, copiedMessage: string) => {
    const text = target === 'css'
      ? exportAsCSS()
      : target === 'changed'
        ? exportOverridesAsJSON()
        : exportAsJSON()
    const copied = await copyText(text)

    if (!copied) {
      showStatus({ tone: 'error', text: 'The browser blocked the clipboard. Try again from a focused tab.' })
      return
    }

    clearTimeout(copiedTimeout.current)
    setCopiedTarget(target)
    copiedTimeout.current = setTimeout(() => setCopiedTarget(null), 2000)
    showStatus({ tone: 'info', text: copiedMessage })
  }

  const handleSave = () => {
    const saved = saveSnapshot()
    setCheckpointExists(hasSnapshot())
    showStatus(saved
      ? { tone: 'info', text: 'Checkpoint saved in this browser' }
      : { tone: 'error', text: 'Could not save the checkpoint. Browser storage is full or disabled.' })
  }

  const handleRestore = () => {
    showStatus(restoreSnapshot()
      ? { tone: 'info', text: 'Checkpoint restored. Undo brings back the previous state.' }
      : { tone: 'error', text: 'No checkpoint saved yet' })
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // Reset so the same file can be imported again.
    event.target.value = ''
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const imported = typeof reader.result === 'string' && importFromJSON(reader.result)
      showStatus(imported
        ? { tone: 'info', text: `Imported ${file.name}` }
        : { tone: 'error', text: 'That file is not a theme export. It needs a JSON object of CSS variables.' })
    }
    reader.onerror = () => showStatus({ tone: 'error', text: `Could not read ${file.name}` })
    reader.readAsText(file)
  }

  return (
    <>
      <p className="te-hint">
        {modifiedCount === 0
          ? 'Nothing changed yet. Exports hold the original theme.'
          : `${modifiedCount} ${modifiedCount === 1 ? 'token' : 'tokens'} changed from the original theme.`}
      </p>

      <div className="te-group">
        <div className="te-group-header">
          <span className="te-group-label">Checkpoint</span>
          <span className="te-group-meta">{checkpointExists ? 'One saved in this browser' : 'None saved'}</span>
        </div>
        <div className="te-button-grid">
          <button type="button" className="te-button" onClick={handleSave}>
            <Bookmark aria-hidden="true" />
            <span>Save checkpoint</span>
          </button>
          <button type="button" className="te-button" onClick={handleRestore} disabled={!checkpointExists}>
            <History aria-hidden="true" />
            <span>Restore checkpoint</span>
          </button>
        </div>
      </div>

      <div className="te-group">
        <div className="te-group-header">
          <span className="te-group-label">Copy to clipboard</span>
        </div>
        <div className="te-button-grid te-button-grid--3">
          {COPY_ACTIONS.map(({ target, label, copied }) => {
            const isCopied = copiedTarget === target

            return (
              <button
                type="button"
                key={target}
                className="te-button te-button--center"
                data-done={isCopied}
                onClick={() => handleCopy(target, copied)}
                aria-label={`Copy ${label}`}
              >
                {isCopied && <Check aria-hidden="true" />}
                <span>{isCopied ? 'Copied' : label}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="te-group">
        <div className="te-group-header">
          <span className="te-group-label">Import</span>
        </div>
        <div className="te-footer">
          <button type="button" className="te-button" onClick={() => fileInputRef.current?.click()}>
            <Upload aria-hidden="true" />
            <span>Import JSON file</span>
          </button>
          <a
            href={creditsUrl}
            target="_blank"
            rel="noreferrer"
            className="te-link"
            aria-label="Credits (opens in a new tab)"
          >
            Credits
            <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          hidden
        />
        {/* One stable live region, so repeated messages are announced reliably. */}
        <p className="te-status" data-tone={status?.tone} role="status">
          {status?.text}
        </p>
      </div>
    </>
  )
}
