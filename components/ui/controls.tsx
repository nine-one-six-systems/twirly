"use client"

import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, MoveVertical, RotateCcw } from "lucide-react"

interface ControlsProps {
  connectionsVisible: boolean
  labelsVisible: boolean
  gridVisible: boolean
  onToggleConnections: () => void
  onToggleLabels: () => void
  onToggleGrid: () => void
  onResetView: () => void
  onToggleManagement: () => void
  onPanLeft?: () => void
  onPanRight?: () => void
  onPanUp?: () => void
  onPanDown?: () => void
  onMoveForward?: () => void
  onMoveBackward?: () => void
  // </CHANGE>
}

export function Controls({
  connectionsVisible,
  labelsVisible,
  gridVisible,
  onToggleConnections,
  onToggleLabels,
  onToggleGrid,
  onResetView,
  onToggleManagement,
  onPanLeft,
  onPanRight,
  onPanUp,
  onPanDown,
  onMoveForward,
  onMoveBackward,
}: ControlsProps) {
  return (
    <>
      <button
        onClick={onToggleManagement}
        className="fixed top-20 right-6 z-50 px-4 py-2 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-lg text-sm font-medium shadow-lg hover:scale-105 transition-transform"
        aria-label="Manage entities"
      >
        ⚙️ Manage
      </button>

      <div className="fixed bottom-6 right-6 z-40 p-4 bg-card/95 backdrop-blur-xl border border-border/50 rounded-xl shadow-lg space-y-4">
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground mb-2">Camera Movement</h4>
          <div className="space-y-2">
            {/* Pan controls */}
            <div className="flex items-center justify-center gap-1">
              <button
                onClick={onPanLeft}
                className="p-2 bg-muted/50 hover:bg-muted text-muted-foreground rounded-lg transition-colors"
                aria-label="Pan camera left"
                title="Pan Left (A)"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="flex flex-col gap-1">
                <button
                  onClick={onPanUp}
                  className="p-2 bg-muted/50 hover:bg-muted text-muted-foreground rounded-lg transition-colors"
                  aria-label="Pan camera up"
                  title="Pan Up (W)"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  onClick={onPanDown}
                  className="p-2 bg-muted/50 hover:bg-muted text-muted-foreground rounded-lg transition-colors"
                  aria-label="Pan camera down"
                  title="Pan Down (S)"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={onPanRight}
                className="p-2 bg-muted/50 hover:bg-muted text-muted-foreground rounded-lg transition-colors"
                aria-label="Pan camera right"
                title="Pan Right (D)"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Depth controls */}
            <div className="flex gap-2">
              <button
                onClick={onMoveForward}
                className="flex-1 px-3 py-2 bg-muted/50 hover:bg-muted text-muted-foreground rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1"
                aria-label="Move camera forward"
                title="Move Forward (Q)"
              >
                <MoveVertical className="w-3 h-3" />
                Forward
              </button>
              <button
                onClick={onMoveBackward}
                className="flex-1 px-3 py-2 bg-muted/50 hover:bg-muted text-muted-foreground rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1"
                aria-label="Move camera backward"
                title="Move Backward (E)"
              >
                <MoveVertical className="w-3 h-3 rotate-180" />
                Back
              </button>
            </div>
          </div>
        </div>
        {/* </CHANGE> */}

        <div>
          <h4 className="text-xs font-semibold text-muted-foreground mb-2">Visual Controls</h4>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={onToggleConnections}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                connectionsVisible
                  ? "bg-primary/20 text-primary border border-primary/30"
                  : "bg-muted/50 text-muted-foreground border border-border/30"
              }`}
              aria-label="Toggle connections visibility"
              aria-pressed={connectionsVisible}
            >
              Connections
            </button>

            <button
              onClick={onToggleLabels}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                labelsVisible
                  ? "bg-primary/20 text-primary border border-primary/30"
                  : "bg-muted/50 text-muted-foreground border border-border/30"
              }`}
              aria-label="Toggle labels visibility"
              aria-pressed={labelsVisible}
            >
              Labels
            </button>

            <button
              onClick={onToggleGrid}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                gridVisible
                  ? "bg-primary/20 text-primary border border-primary/30"
                  : "bg-muted/50 text-muted-foreground border border-border/30"
              }`}
              aria-label="Toggle grid visibility"
              aria-pressed={gridVisible}
            >
              Grid
            </button>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold text-muted-foreground mb-2">Navigation</h4>
          <button
            onClick={onResetView}
            className="w-full px-3 py-1.5 bg-muted/50 hover:bg-muted text-muted-foreground rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-2"
            aria-label="Reset camera view"
          >
            <RotateCcw className="w-3 h-3" />
            Reset View
          </button>
        </div>
      </div>
    </>
  )
}
