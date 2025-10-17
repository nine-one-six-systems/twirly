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
  onPanStart?: (direction: "left" | "right" | "up" | "down" | "forward" | "backward") => void
  onPanStop?: () => void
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
  onPanStart,
  onPanStop,
}: ControlsProps) {
  const handlePanStart = (direction: "left" | "right" | "up" | "down" | "forward" | "backward") => {
    onPanStart?.(direction)
  }

  const handlePanStop = () => {
    onPanStop?.()
  }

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
            <div className="flex items-center justify-center gap-1">
              <button
                onMouseDown={() => handlePanStart("left")}
                onMouseUp={handlePanStop}
                onMouseLeave={handlePanStop}
                onTouchStart={() => handlePanStart("left")}
                onTouchEnd={handlePanStop}
                className="p-2 bg-muted/50 hover:bg-muted active:bg-muted/70 text-muted-foreground rounded-lg transition-colors"
                aria-label="Pan camera left"
                title="Pan Left (Hold A or click and hold)"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="flex flex-col gap-1">
                <button
                  onMouseDown={() => handlePanStart("up")}
                  onMouseUp={handlePanStop}
                  onMouseLeave={handlePanStop}
                  onTouchStart={() => handlePanStart("up")}
                  onTouchEnd={handlePanStop}
                  className="p-2 bg-muted/50 hover:bg-muted active:bg-muted/70 text-muted-foreground rounded-lg transition-colors"
                  aria-label="Pan camera up"
                  title="Pan Up (Hold W or click and hold)"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  onMouseDown={() => handlePanStart("down")}
                  onMouseUp={handlePanStop}
                  onMouseLeave={handlePanStop}
                  onTouchStart={() => handlePanStart("down")}
                  onTouchEnd={handlePanStop}
                  className="p-2 bg-muted/50 hover:bg-muted active:bg-muted/70 text-muted-foreground rounded-lg transition-colors"
                  aria-label="Pan camera down"
                  title="Pan Down (Hold S or click and hold)"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
              <button
                onMouseDown={() => handlePanStart("right")}
                onMouseUp={handlePanStop}
                onMouseLeave={handlePanStop}
                onTouchStart={() => handlePanStart("right")}
                onTouchEnd={handlePanStop}
                className="p-2 bg-muted/50 hover:bg-muted active:bg-muted/70 text-muted-foreground rounded-lg transition-colors"
                aria-label="Pan camera right"
                title="Pan Right (Hold D or click and hold)"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onMouseDown={() => handlePanStart("forward")}
                onMouseUp={handlePanStop}
                onMouseLeave={handlePanStop}
                onTouchStart={() => handlePanStart("forward")}
                onTouchEnd={handlePanStop}
                className="flex-1 px-3 py-2 bg-muted/50 hover:bg-muted active:bg-muted/70 text-muted-foreground rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1"
                aria-label="Move camera forward"
                title="Move Forward (Hold Q or click and hold)"
              >
                <MoveVertical className="w-3 h-3" />
                Forward
              </button>
              <button
                onMouseDown={() => handlePanStart("backward")}
                onMouseUp={handlePanStop}
                onMouseLeave={handlePanStop}
                onTouchStart={() => handlePanStart("backward")}
                onTouchEnd={handlePanStop}
                className="flex-1 px-3 py-2 bg-muted/50 hover:bg-muted active:bg-muted/70 text-muted-foreground rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1"
                aria-label="Move camera backward"
                title="Move Backward (Hold E or click and hold)"
              >
                <MoveVertical className="w-3 h-3 rotate-180" />
                Back
              </button>
            </div>
          </div>
        </div>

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
