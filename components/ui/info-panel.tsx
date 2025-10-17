"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"

interface InfoPanelProps {
  stats: {
    entityCount: number
    connectionCount: number
    layerCount: number
    sectorCount: number
  }
}

export function InfoPanel({ stats }: InfoPanelProps) {
  const [isExpanded, setIsExpanded] = useState(true)

  return (
    <div className="fixed top-20 left-6 z-40 w-80 bg-card/95 backdrop-blur-xl border border-border rounded-xl shadow-lg overflow-hidden transition-all">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-muted/30 transition-colors"
        aria-expanded={isExpanded}
        aria-label={isExpanded ? "Collapse ecosystem info" : "Expand ecosystem info"}
      >
        <div className="flex items-center gap-2">
          <span className="text-xl">⚡</span>
          <h2 className="text-lg font-semibold text-primary">NineOneSix Ecosystem</h2>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-5 h-5 text-muted-foreground" />
        )}
      </button>

      <div
        className={`transition-all duration-300 ease-in-out ${
          isExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-4 pb-4">
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
            Interactive visualization of interconnected business platforms and services
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
              <div className="text-2xl font-semibold text-primary">{stats.entityCount}</div>
              <div className="text-xs text-muted-foreground mt-1">Entities</div>
            </div>

            <div className="p-3 bg-accent/5 rounded-lg border border-accent/20">
              <div className="text-2xl font-semibold text-accent">{stats.connectionCount}</div>
              <div className="text-xs text-muted-foreground mt-1">Connections</div>
            </div>

            <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
              <div className="text-2xl font-semibold text-primary">{stats.layerCount}</div>
              <div className="text-xs text-muted-foreground mt-1">Layers</div>
            </div>

            <div className="p-3 bg-accent/5 rounded-lg border border-accent/20">
              <div className="text-2xl font-semibold text-accent">{stats.sectorCount}</div>
              <div className="text-xs text-muted-foreground mt-1">Sectors</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
