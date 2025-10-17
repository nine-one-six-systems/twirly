"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"

interface LegendProps {
  serviceVisibility: Record<string, boolean>
  onToggleService: (service: string) => void
}

export function Legend({ serviceVisibility, onToggleService }: LegendProps) {
  const [isExpanded, setIsExpanded] = useState(true)

  const sectors = [
    { id: "core", label: "Core Infrastructure", color: "#916AFF" },
    { id: "partner", label: "Strategic Partners", color: "#FF6B35" },
    { id: "healthcare", label: "Healthcare", color: "#FF1744" },
    { id: "fintech", label: "FinTech", color: "#00E676" },
    { id: "home-services", label: "Home Services", color: "#FFD600" },
    { id: "missions", label: "Non-Profit", color: "#00BCD4" },
    { id: "agriculture", label: "Agriculture", color: "#95E77E" },
    { id: "client", label: "Clients", color: "#9C27B0" },
  ]

  return (
    <div className="fixed bottom-6 left-6 z-40 bg-card/95 backdrop-blur-xl border border-border/50 rounded-xl shadow-lg overflow-hidden transition-all">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-muted/30 transition-colors"
        aria-expanded={isExpanded}
        aria-label={isExpanded ? "Collapse service layers" : "Expand service layers"}
      >
        <h3 className="text-sm font-semibold text-foreground">Service Layers (Click to Toggle)</h3>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>

      <div
        className={`transition-all duration-300 ease-in-out ${
          isExpanded ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-4 pb-4">
          <div className="space-y-2">
            {sectors.map((sector) => {
              const isVisible = serviceVisibility[sector.id]
              return (
                <button
                  key={sector.id}
                  onClick={() => onToggleService(sector.id)}
                  className={`flex items-center gap-3 w-full text-left hover:bg-muted/30 p-2 rounded-lg transition-all ${
                    isVisible ? "opacity-100" : "opacity-40"
                  }`}
                  aria-label={`${isVisible ? "Hide" : "Show"} ${sector.label}`}
                >
                  <div
                    className="w-6 h-1 rounded-full transition-all"
                    style={{
                      background: sector.color,
                      boxShadow: isVisible ? `0 0 8px ${sector.color}` : "none",
                    }}
                  />
                  <span className="text-sm text-muted-foreground">{sector.label}</span>
                  {!isVisible && <span className="ml-auto text-xs text-muted-foreground/50">Hidden</span>}
                </button>
              )
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-border/50">
            <h4 className="text-xs font-semibold mb-2 text-muted-foreground">Connection Types</h4>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="w-4 h-0.5 bg-yellow-500 rounded" />
                <span className="text-xs text-muted-foreground">Financial</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-0.5 bg-cyan-500 rounded" />
                <span className="text-xs text-muted-foreground">Data</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-0.5 bg-purple-500 rounded" />
                <span className="text-xs text-muted-foreground">Services</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-0.5 bg-green-500 rounded" />
                <span className="text-xs text-muted-foreground">Community</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
