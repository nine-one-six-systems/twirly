"use client"

interface TopToolbarProps {
  onAddEntity: () => void
  onExport: () => void
  onImport: () => void
  onSave: () => void
}

export function TopToolbar({ onAddEntity, onExport, onImport, onSave }: TopToolbarProps) {
  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between gap-4 px-6 py-3 bg-card/98 backdrop-blur-xl border-b border-border shadow-sm">
      <div className="flex items-center gap-3">
        <span className="text-2xl">⚡</span>
        <span className="text-lg font-semibold text-foreground">NineOneSix Ecosystem</span>
      </div>

      <div className="flex-1 max-w-md">
        <input
          type="text"
          placeholder="Search entities..."
          className="w-full px-4 py-2 bg-background border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onAddEntity}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 shadow-sm transition-all hover:shadow"
        >
          + Add Entity
        </button>

        <button
          onClick={onExport}
          className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-sm font-medium hover:bg-secondary/80 border border-border transition-all"
        >
          Export
        </button>

        <button
          onClick={onImport}
          className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-sm font-medium hover:bg-secondary/80 border border-border transition-all"
        >
          Import
        </button>

        <button
          onClick={onSave}
          className="px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 shadow-sm transition-all hover:shadow"
        >
          Save
        </button>
      </div>
    </div>
  )
}
