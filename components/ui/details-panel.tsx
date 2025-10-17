"use client"

import { X, Edit, Trash2, Focus } from "lucide-react"
import type { Entity, Connection } from "@/lib/ecosystem-data"

interface DetailsPanelProps {
  entity: Entity
  connections: Connection[]
  entities: Map<string, any>
  onClose: () => void
  onEdit: () => void
  onDelete: () => void
  onFocus: () => void
}

export function DetailsPanel({ entity, connections, entities, onClose, onEdit, onDelete, onFocus }: DetailsPanelProps) {
  const serviceNames: Record<string, string> = {
    core: "Core Infrastructure",
    partner: "Strategic Partners",
    healthcare: "Healthcare",
    fintech: "FinTech",
    "home-services": "Home Services",
    missions: "Non-Profit",
    agriculture: "Agriculture",
    client: "Clients",
  }

  const connectionTypeColors: Record<string, string> = {
    financial: "border-l-yellow-500",
    data: "border-l-cyan-500",
    services: "border-l-purple-500",
    community: "border-l-green-500",
  }

  return (
    <>
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
        onClick={onClose}
        role="presentation"
        aria-hidden="true"
      />

      <div
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] bg-card/98 backdrop-blur-xl border border-border/50 rounded-xl shadow-2xl z-50 max-h-[80vh] overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="details-panel-title"
      >
        <div className="p-4 border-b border-border/50 flex items-center justify-between">
          <h2 id="details-panel-title" className="text-lg font-semibold text-foreground">
            Entity Details
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
            aria-label="Close details panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          <div className="space-y-3">
            <div className="flex justify-between items-start gap-4">
              <span className="text-sm text-muted-foreground font-medium flex-shrink-0">Name:</span>
              <span className="text-sm font-semibold text-right">{entity.name}</span>
            </div>

            <div className="flex justify-between items-start gap-4">
              <span className="text-sm text-muted-foreground font-medium flex-shrink-0">Description:</span>
              <span className="text-sm text-right">{entity.description}</span>
            </div>

            <div className="flex justify-between items-start gap-4">
              <span className="text-sm text-muted-foreground font-medium flex-shrink-0">Type:</span>
              <span className="text-sm">
                {entity.isProject ? (
                  <span className="px-2 py-1 bg-blue-500/20 text-blue-600 rounded text-xs font-medium">Project</span>
                ) : entity.isPotential ? (
                  <span className="px-2 py-1 bg-purple-500/20 text-purple-600 rounded text-xs font-medium">
                    Potential Client
                  </span>
                ) : (
                  <span className="px-2 py-1 bg-cyan-500/20 text-cyan-600 rounded text-xs font-medium">Entity</span>
                )}
              </span>
            </div>

            <div className="flex justify-between items-start gap-4">
              <span className="text-sm text-muted-foreground font-medium flex-shrink-0">Service:</span>
              <span className="text-sm font-medium">{serviceNames[entity.sector] || entity.sector}</span>
            </div>

            <div className="flex justify-between items-start gap-4">
              <span className="text-sm text-muted-foreground font-medium flex-shrink-0">Position:</span>
              <span className="text-sm">
                Angle: {entity.angle}°, Radius: {(entity.radius * 100).toFixed(0)}%
              </span>
            </div>

            <div className="flex justify-between items-start gap-4">
              <span className="text-sm text-muted-foreground font-medium flex-shrink-0">Connections:</span>
              <span className="text-sm font-semibold text-primary">{connections.length}</span>
            </div>
          </div>

          {connections.length > 0 && (
            <div className="pt-4 border-t border-border/50">
              <h3 className="text-sm font-semibold mb-3">Connected Entities</h3>
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {connections.map((conn, i) => {
                  const otherId = conn.from === entity.id ? conn.to : conn.from
                  const otherEntity = entities.get(otherId)
                  const direction = conn.from === entity.id ? "→" : "←"

                  return (
                    <div
                      key={i}
                      className={`p-3 bg-muted/30 rounded-lg border-l-4 ${connectionTypeColors[conn.type]} hover:bg-muted/50 transition-colors`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span className="text-xs text-muted-foreground flex-shrink-0">{direction}</span>
                          <span className="text-sm font-medium truncate">
                            {otherEntity ? otherEntity.data.name : otherId}
                          </span>
                        </div>
                        <span className="text-xs px-2 py-0.5 bg-background rounded capitalize flex-shrink-0">
                          {conn.type}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {connections.length === 0 && (
            <div className="pt-4 border-t border-border/50">
              <div className="text-center text-sm text-muted-foreground py-8">
                <p>No connections yet</p>
                <p className="text-xs mt-1">Add connections in the Entity Management panel</p>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-border/50 flex gap-2">
          <button
            onClick={onEdit}
            className="flex-1 px-3 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            aria-label="Edit entity"
          >
            <Edit className="w-4 h-4" /> Edit
          </button>

          <button
            onClick={onDelete}
            className="flex-1 px-3 py-2 bg-destructive text-destructive-foreground rounded-lg text-sm font-medium hover:bg-destructive/90 transition-colors flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            aria-label="Delete entity"
          >
            <Trash2 className="w-4 h-4" /> Delete
          </button>

          <button
            onClick={onFocus}
            className="flex-1 px-3 py-2 bg-secondary text-secondary-foreground rounded-lg text-sm font-medium hover:bg-secondary/80 transition-colors flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            aria-label="Focus camera on entity"
          >
            <Focus className="w-4 h-4" /> Focus
          </button>
        </div>
      </div>
    </>
  )
}
