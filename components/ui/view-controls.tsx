"use client"

import type { CameraManager } from "@/lib/camera-manager"

interface ViewControlsProps {
  cameraManager: CameraManager | null
}

export function ViewControls({ cameraManager }: ViewControlsProps) {
  const views = [
    { id: "orbit", label: "Orbit", icon: "🌐", key: "1" },
    { id: "top", label: "Top", icon: "📍", key: "2" },
    { id: "isometric", label: "Isometric", icon: "◳", key: "4" },
    { id: "bottom", label: "Bottom", icon: "⬇️", key: "5" },
  ]

  return (
    <div className="fixed top-20 right-6 z-40 flex gap-2 p-2 bg-card/95 backdrop-blur-xl border border-border/50 rounded-xl shadow-lg">
      {views.map((view) => (
        <button
          key={view.id}
          onClick={() => cameraManager?.setExtendedView(view.id as any)}
          className="flex items-center gap-2 px-4 py-2 bg-muted/50 hover:bg-primary/20 border border-border/30 rounded-lg text-sm font-medium text-foreground transition-all hover:scale-105"
          title={`Press ${view.key}`}
        >
          <span>{view.icon}</span>
          <span>{view.label}</span>
        </button>
      ))}
    </div>
  )
}
