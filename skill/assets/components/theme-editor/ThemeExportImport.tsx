import { useState, useRef } from 'react'
import { Bookmark, Check, FileCode, FileJson, GitFork, History, Upload } from 'lucide-react'

interface ThemeExportImportProps {
  creditsUrl: string
  modifiedCount: number
  exportAsCSS: () => string
  exportAsJSON: () => string
  exportOverridesAsJSON: () => string
  importFromJSON: (json: string) => boolean
  saveSnapshot: () => boolean
  restoreSnapshot: () => boolean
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
}: ThemeExportImportProps) {
  const [copiedCSS, setCopiedCSS] = useState(false)
  const [copiedJSON, setCopiedJSON] = useState(false)
  const [copiedOverrides, setCopiedOverrides] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)
  const [snapshotMessage, setSnapshotMessage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleCopyCSS = () => {
    navigator.clipboard.writeText(exportAsCSS())
    setCopiedCSS(true)
    setTimeout(() => setCopiedCSS(false), 2000)
  }

  const handleCopyJSON = () => {
    navigator.clipboard.writeText(exportAsJSON())
    setCopiedJSON(true)
    setTimeout(() => setCopiedJSON(false), 2000)
  }

  const handleCopyOverrides = () => {
    navigator.clipboard.writeText(exportOverridesAsJSON())
    setCopiedOverrides(true)
    setTimeout(() => setCopiedOverrides(false), 2000)
  }

  const showSnapshotMessage = (message: string) => {
    setSnapshotMessage(message)
    setTimeout(() => setSnapshotMessage(null), 2000)
  }

  const handleImport = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      const success = importFromJSON(text)
      if (!success) {
        setImportError('Invalid JSON file. Make sure it contains theme token values.')
        setTimeout(() => setImportError(null), 3000)
      }
    }
    reader.readAsText(file)

    // Reset so the same file can be imported again
    e.target.value = ''
  }

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xs font-semibold text-foreground">Theme workflow</h3>
          <p className="mt-0.5 text-[10px] leading-relaxed text-muted-foreground">
            Save a working state or move theme tokens between projects.
          </p>
        </div>
        <span className="rounded-md bg-primary/15 px-2 py-1 text-[10px] font-bold tabular-nums text-primary">
          {modifiedCount} changed
        </span>
      </div>

      <section>
        <div className="mb-1.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Checkpoint</div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => showSnapshotMessage(saveSnapshot() ? 'Checkpoint saved' : 'Could not save checkpoint')}
            className="flex min-h-10 items-center gap-2 rounded-md border border-border bg-secondary/35 px-2.5 text-left text-xs text-secondary-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Bookmark className="h-4 w-4 text-muted-foreground" />
            Save
          </button>

          <button
            type="button"
            onClick={() => showSnapshotMessage(restoreSnapshot() ? 'Checkpoint restored' : 'No checkpoint available')}
            className="flex min-h-10 items-center gap-2 rounded-md border border-border bg-secondary/35 px-2.5 text-left text-xs text-secondary-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <History className="h-4 w-4 text-muted-foreground" />
            Restore
          </button>
        </div>
      </section>

      <section className="border-t border-border/50 pt-2">
        <div className="mb-1.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Export and import</div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={handleCopyCSS}
            className="flex min-h-10 items-center gap-2 rounded-md border border-border bg-secondary/35 px-2.5 text-left text-xs text-secondary-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            {copiedCSS ? <Check className="h-4 w-4 text-primary" /> : <FileCode className="h-4 w-4 text-muted-foreground" />}
            {copiedCSS ? 'Copied' : 'Copy CSS'}
          </button>

          <button
            type="button"
            onClick={handleCopyOverrides}
            className="flex min-h-10 items-center gap-2 rounded-md border border-border bg-secondary/35 px-2.5 text-left text-xs text-secondary-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            {copiedOverrides ? <Check className="h-4 w-4 text-primary" /> : <FileJson className="h-4 w-4 text-muted-foreground" />}
            {copiedOverrides ? 'Copied' : 'Changed JSON'}
          </button>

          <button
            type="button"
            onClick={handleCopyJSON}
            className="flex min-h-10 items-center gap-2 rounded-md border border-border bg-secondary/35 px-2.5 text-left text-xs text-secondary-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            {copiedJSON ? <Check className="h-4 w-4 text-primary" /> : <FileJson className="h-4 w-4 text-muted-foreground" />}
            {copiedJSON ? 'Copied' : 'Full JSON'}
          </button>

          <button
            type="button"
            onClick={handleImport}
            className="flex min-h-10 items-center gap-2 rounded-md border border-border bg-secondary/35 px-2.5 text-left text-xs text-secondary-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Upload className="h-4 w-4 text-muted-foreground" />
            Import JSON
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileChange}
          className="hidden"
        />
      </section>

      <section className="border-t border-border/50 pt-2">
        <a
          href={creditsUrl}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-9 items-center gap-2 rounded-md px-2 text-xs text-muted-foreground transition-colors hover:bg-secondary/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
          Credits
        </a>
      </section>

      {importError && (
        <p className="text-xs text-destructive" role="alert">{importError}</p>
      )}
      {snapshotMessage && (
        <p className="text-xs text-muted-foreground" role="status">{snapshotMessage}</p>
      )}
    </div>
  )
}
