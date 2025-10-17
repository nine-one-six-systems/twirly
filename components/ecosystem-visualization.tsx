"use client"

import { useEffect, useRef, useState } from "react"
import { TopToolbar } from "./ui/top-toolbar"
import { ViewControls } from "./ui/view-controls"
import { InfoPanel } from "./ui/info-panel"
import { Legend } from "./ui/legend"
import { Controls } from "./ui/controls"
import { EntityManagement } from "./ui/entity-management"
import { DetailsPanel } from "./ui/details-panel"
import { ecosystemData, type Entity, type Connection, type Layer } from "@/lib/ecosystem-data"

class CameraManager {
  private camera: any
  private controls: any
  private THREE: any

  constructor(camera: any, controls: any, THREE: any) {
    this.camera = camera
    this.controls = controls
    this.THREE = THREE
  }

  setView(view: "orbit" | "top" | "isometric" | "bottom") {
    const duration = 1000
    const startPosition = this.camera.position.clone()
    const startTarget = this.controls.target.clone()

    let endPosition: any
    let endTarget: any

    switch (view) {
      case "top":
        endPosition = new this.THREE.Vector3(0, 100, 0)
        endTarget = new this.THREE.Vector3(0, 0, 0)
        break
      case "isometric":
        endPosition = new this.THREE.Vector3(60, 60, 60)
        endTarget = new this.THREE.Vector3(0, 10, 0)
        break
      case "bottom":
        endPosition = new this.THREE.Vector3(0, -80, 0)
        endTarget = new this.THREE.Vector3(0, 0, 0)
        break
      default:
        endPosition = new this.THREE.Vector3(50, 40, 70)
        endTarget = new this.THREE.Vector3(0, 10, 0)
    }

    const startTime = Date.now()

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = this.easeInOutCubic(progress)

      this.camera.position.lerpVectors(startPosition, endPosition, eased)
      this.controls.target.lerpVectors(startTarget, endTarget, eased)
      this.controls.update()

      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }

    animate()
  }

  setExtendedView(view: "orbit" | "top" | "isometric" | "bottom") {
    this.setView(view)
  }

  focusOnPoint(target: any, distance = 30) {
    const duration = 1000
    const startPosition = this.camera.position.clone()
    const startTarget = this.controls.target.clone()

    const direction = new this.THREE.Vector3()
    direction.subVectors(this.camera.position, this.controls.target).normalize()

    const endTarget = target.clone()
    const endPosition = target.clone().add(direction.multiplyScalar(distance))

    const startTime = Date.now()

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = this.easeInOutCubic(progress)

      this.camera.position.lerpVectors(startPosition, endPosition, eased)
      this.controls.target.lerpVectors(startTarget, endTarget, eased)
      this.controls.update()

      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }

    animate()
  }

  panLeft(distance = 5) {
    const direction = new this.THREE.Vector3()
    this.camera.getWorldDirection(direction)

    const right = new this.THREE.Vector3()
    right.crossVectors(this.camera.up, direction).normalize()

    this.camera.position.addScaledVector(right, distance)
    this.controls.target.addScaledVector(right, distance)
    this.controls.update()
  }

  panRight(distance = 5) {
    this.panLeft(-distance)
  }

  panUp(distance = 5) {
    const up = new this.THREE.Vector3(0, 1, 0)
    this.camera.position.addScaledVector(up, distance)
    this.controls.target.addScaledVector(up, distance)
    this.controls.update()
  }

  panDown(distance = 5) {
    this.panUp(-distance)
  }

  moveForward(distance = 5) {
    const direction = new this.THREE.Vector3()
    this.camera.getWorldDirection(direction)

    this.camera.position.addScaledVector(direction, distance)
    this.controls.target.addScaledVector(direction, distance)
    this.controls.update()
  }

  moveBackward(distance = 5) {
    this.moveForward(-distance)
  }

  private easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  }
}

export function EcosystemVisualization() {
  const containerRef = useRef<HTMLDivElement>(null)
  const isInitializedRef = useRef(false)

  const [scene, setScene] = useState<any>(null)
  const [camera, setCamera] = useState<any>(null)
  const [renderer, setRenderer] = useState<any>(null)
  const [controls, setControls] = useState<any>(null)
  const [cameraManager, setCameraManager] = useState<any>(null)
  const [THREE, setTHREE] = useState<any>(null)

  const cameraManagerRef = useRef<any>(null)

  const [layers, setLayers] = useState<Layer[]>(ecosystemData.layers)
  const [entities, setEntities] = useState<Map<string, any>>(new Map())
  const [connections, setConnections] = useState<Connection[]>(ecosystemData.connections)
  const [connectionLines, setConnectionLines] = useState<any[]>([])
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null)
  const [hoveredEntity, setHoveredEntity] = useState<Entity | null>(null)
  const [stats, setStats] = useState({
    entityCount: 0,
    connectionCount: 0,
    layerCount: 5,
    sectorCount: 8,
  })

  // Visibility states
  const [connectionsVisible, setConnectionsVisible] = useState(true)
  const [labelsVisible, setLabelsVisible] = useState(true)
  const [gridVisible, setGridVisible] = useState(false)
  const [managementOpen, setManagementOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)

  const [serviceVisibility, setServiceVisibility] = useState<Record<string, boolean>>({
    core: true,
    partner: true,
    healthcare: true,
    fintech: true,
    "home-services": true,
    missions: true,
    agriculture: true,
    client: true,
  })

  const [isPanning, setIsPanning] = useState(false)
  const [panDirection, setPanDirection] = useState<"left" | "right" | "up" | "down" | "forward" | "backward" | null>(
    null,
  )
  const panIntervalRef = useRef<number | null>(null)

  useEffect(() => {
    if (!containerRef.current || isInitializedRef.current) return

    isInitializedRef.current = true

    let animationId: number
    let cleanup: (() => void) | null = null

    const initScene = async () => {
      console.log("[v0] Starting scene initialization...")
      const THREE = await import("three")
      const { OrbitControls } = await import("three/addons/controls/OrbitControls.js")

      if (!containerRef.current) return

      THREE.ColorManagement.enabled = true
      setTHREE(THREE)

      const newScene = new THREE.Scene()
      newScene.background = new THREE.Color(0xe8eef3)
      newScene.fog = new THREE.FogExp2(0xe8eef3, 0.0012)
      console.log("[v0] Scene created:", newScene)

      const newCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000)
      newCamera.position.set(50, 40, 70)
      console.log("[v0] Camera created at position:", newCamera.position)

      const newRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      newRenderer.setSize(window.innerWidth, window.innerHeight)
      newRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      newRenderer.shadowMap.enabled = true
      newRenderer.shadowMap.type = THREE.PCFSoftShadowMap
      containerRef.current.appendChild(newRenderer.domElement)
      console.log("[v0] Renderer created and attached to DOM")

      const newControls = new OrbitControls(newCamera, newRenderer.domElement)
      newControls.enableDamping = true
      newControls.dampingFactor = 0.05
      newControls.maxPolarAngle = Math.PI * 0.9
      newControls.minDistance = 20
      newControls.maxDistance = 200
      newControls.target.set(0, 10, 0)
      console.log("[v0] OrbitControls created")

      const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
      newScene.add(ambientLight)

      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
      directionalLight.position.set(50, 100, 50)
      directionalLight.castShadow = true
      directionalLight.shadow.mapSize.width = 2048
      directionalLight.shadow.mapSize.height = 2048
      newScene.add(directionalLight)

      const fillLight = new THREE.DirectionalLight(0xffffff, 0.3)
      fillLight.position.set(-50, 50, -50)
      newScene.add(fillLight)

      const purpleLight = new THREE.PointLight(0x916aff, 0.2, 50)
      purpleLight.position.set(0, 20, 0)
      newScene.add(purpleLight)
      console.log("[v0] Lights added to scene")

      setScene(newScene)
      setCamera(newCamera)
      setRenderer(newRenderer)
      setControls(newControls)

      const camManager = new CameraManager(newCamera, newControls, THREE)
      setCameraManager(camManager)
      cameraManagerRef.current = camManager
      console.log("[v0] CameraManager created")

      console.log("[v0] About to import visualization functions...")
      const { createRings, createEntities, createConnections } = await import("@/lib/visualization")
      console.log("[v0] Visualization functions imported successfully")

      console.log("[v0] Creating rings with layers:", layers)
      createRings(newScene, layers, THREE)
      console.log("[v0] Rings created, scene children count:", newScene.children.length)

      console.log("[v0] Creating entities...")
      const entityMap = createEntities(newScene, layers, THREE)
      console.log(
        "[v0] Entities created, entity count:",
        entityMap.size,
        "scene children count:",
        newScene.children.length,
      )

      // Force all label textures to update after creation
      entityMap.forEach((entity: any) => {
        if (entity.label && entity.label.material && entity.label.material.map) {
          entity.label.material.map.needsUpdate = true
          entity.label.material.needsUpdate = true
        }
      })

      console.log("[v0] Creating connections...")
      const lines = createConnections(newScene, connections, entityMap, THREE)
      console.log(
        "[v0] Connections created, line count:",
        lines.length,
        "scene children count:",
        newScene.children.length,
      )

      setEntities(entityMap)
      setConnectionLines(lines)
      setStats({
        entityCount: entityMap.size,
        connectionCount: connections.length,
        layerCount: layers.length,
        sectorCount: 8,
      })

      const raycaster = new THREE.Raycaster()
      const mouse = new THREE.Vector2()

      const onMouseMove = (event: MouseEvent) => {
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1

        raycaster.setFromCamera(mouse, newCamera)
        const meshes = Array.from(entities.values()).map((e: any) => e.mesh)
        const intersects = raycaster.intersectObjects(meshes)

        meshes.forEach((mesh: any) => {
          mesh.scale.setScalar(1)
        })

        if (intersects.length > 0) {
          const entity = intersects[0].object.userData
          setHoveredEntity(entity)
          intersects[0].object.scale.setScalar(1.1)
        } else {
          setHoveredEntity(null)
        }
      }

      const onClick = (event: MouseEvent) => {
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1

        raycaster.setFromCamera(mouse, newCamera)
        const meshes = Array.from(entities.values()).map((e: any) => e.mesh)
        const intersects = raycaster.intersectObjects(meshes)

        if (intersects.length > 0) {
          const entity = intersects[0].object.userData
          setSelectedEntity(entity)
          setDetailsOpen(true)
        }
      }

      const onKeyDown = (event: KeyboardEvent) => {
        const manager = cameraManagerRef.current
        if (!manager) return

        if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
          return
        }

        const moveDistance = event.shiftKey ? 10 : 5

        switch (event.key.toLowerCase()) {
          case "w":
          case "arrowup":
            event.preventDefault()
            manager.panUp(moveDistance)
            break
          case "s":
          case "arrowdown":
            event.preventDefault()
            manager.panDown(moveDistance)
            break
          case "a":
          case "arrowleft":
            event.preventDefault()
            manager.panLeft(moveDistance)
            break
          case "d":
          case "arrowright":
            event.preventDefault()
            manager.panRight(moveDistance)
            break
          case "q":
            event.preventDefault()
            manager.moveForward(moveDistance)
            break
          case "e":
            event.preventDefault()
            manager.moveBackward(moveDistance)
            break
        }
      }

      window.addEventListener("keydown", onKeyDown)
      window.addEventListener("mousemove", onMouseMove)
      window.addEventListener("click", onClick)

      const animate = () => {
        animationId = requestAnimationFrame(animate)

        newControls.update()

        if (labelsVisible) {
          entities.forEach((entity: any) => {
            if (entity.label) {
              // Use lookAt for more reliable camera-facing behavior
              entity.label.lookAt(newCamera.position)
            }
          })
        }

        newRenderer.render(newScene, newCamera)
      }

      console.log("[v0] Starting animation loop...")
      animate()
      console.log("[v0] Animation loop started")

      const handleResize = () => {
        newCamera.aspect = window.innerWidth / window.innerHeight
        newCamera.updateProjectionMatrix()
        newRenderer.setSize(window.innerWidth, window.innerHeight)
      }
      window.addEventListener("resize", handleResize)

      cleanup = () => {
        cancelAnimationFrame(animationId)
        window.removeEventListener("resize", handleResize)
        window.removeEventListener("mousemove", onMouseMove)
        window.removeEventListener("click", onClick)
        window.removeEventListener("keydown", onKeyDown)
        newRenderer?.dispose()
        isInitializedRef.current = false
      }
    }

    initScene()

    return () => {
      if (cleanup) cleanup()
    }
  }, []) // Remove dependencies to prevent re-initialization

  useEffect(() => {
    entities.forEach((entity) => {
      if (entity.label) {
        entity.label.visible = labelsVisible
      }
    })
  }, [labelsVisible, entities])

  useEffect(() => {
    connectionLines.forEach((conn) => {
      if (conn.line) conn.line.visible = connectionsVisible
      if (conn.tube) conn.tube.visible = connectionsVisible
    })
  }, [connectionsVisible, connectionLines])

  useEffect(() => {
    entities.forEach((entity) => {
      const isVisible = serviceVisibility[entity.data.sector]
      entity.mesh.visible = isVisible
      if (entity.label) entity.label.visible = isVisible && labelsVisible
    })
  }, [serviceVisibility, entities, labelsVisible])

  const handleAddEntity = async (newEntity: Omit<Entity, "id">) => {
    if (!scene || !THREE) return

    const entityId = newEntity.name.toLowerCase().replace(/\s+/g, "-")
    const entity: Entity = { ...newEntity, id: entityId }

    const layerIndex = Number.parseInt((newEntity as any).layerIndex || "0")
    const layer = layers[layerIndex]

    const updatedLayers = [...layers]
    updatedLayers[layerIndex].entities.push(entity)
    setLayers(updatedLayers)

    const { createSingleEntity } = await import("@/lib/visualization")
    const entityData = createSingleEntity(scene, entity, layer, connections, THREE)

    const newEntities = new Map(entities)
    newEntities.set(entityId, entityData)
    setEntities(newEntities)

    setStats((prev) => ({ ...prev, entityCount: newEntities.size }))
  }

  const handleEditEntity = async (id: string, updates: Partial<Entity>) => {
    if (!scene || !THREE) return

    const entityData = entities.get(id)
    if (!entityData) return

    scene.remove(entityData.mesh)

    const updatedEntity = { ...entityData.data, ...updates }

    const updatedLayers = layers.map((layer) => ({
      ...layer,
      entities: layer.entities.map((e) => (e.id === id ? updatedEntity : e)),
    }))
    setLayers(updatedLayers)

    const layer = updatedLayers.find((l) => l.entities.some((e) => e.id === id))
    if (!layer) return

    const { createSingleEntity } = await import("@/lib/visualization")
    const newEntityData = createSingleEntity(scene, updatedEntity, layer, connections, THREE)

    const newEntities = new Map(entities)
    newEntities.set(id, newEntityData)
    setEntities(newEntities)
  }

  const handleDeleteEntity = (id: string) => {
    if (!scene) return

    const entityData = entities.get(id)
    if (!entityData) return

    scene.remove(entityData.mesh)

    const newEntities = new Map(entities)
    newEntities.delete(id)
    setEntities(newEntities)

    const updatedLayers = layers.map((layer) => ({
      ...layer,
      entities: layer.entities.filter((e) => e.id !== id),
    }))
    setLayers(updatedLayers)

    const updatedConnections = connections.filter((c) => c.from !== id && c.to !== id)
    setConnections(updatedConnections)

    setStats((prev) => ({
      ...prev,
      entityCount: newEntities.size,
      connectionCount: updatedConnections.length,
    }))
  }

  const handleAddConnection = async (connection: Connection) => {
    if (!scene || !THREE) return

    const updatedConnections = [...connections, connection]
    setConnections(updatedConnections)

    const { createSingleConnection } = await import("@/lib/visualization")
    const line = createSingleConnection(scene, connection, entities, THREE)
    if (line) {
      setConnectionLines([...connectionLines, line])
      setStats((prev) => ({ ...prev, connectionCount: updatedConnections.length }))
    }
  }

  const handleToggleService = (service: string) => {
    setServiceVisibility((prev) => ({
      ...prev,
      [service]: !prev[service],
    }))
  }

  const handleFocusEntity = (entityId: string) => {
    const entityData = entities.get(entityId)
    if (!entityData || !cameraManager) return

    const target = entityData.mesh.position
    cameraManager.focusOnPoint(target)
  }

  const handlePanStart = (direction: "left" | "right" | "up" | "down" | "forward" | "backward") => {
    if (!cameraManager) return

    setIsPanning(true)
    setPanDirection(direction)

    // Start continuous panning
    const panSpeed = 0.5 // Smooth, slower speed for continuous movement

    const pan = () => {
      if (!cameraManager) return

      switch (direction) {
        case "left":
          cameraManager.panLeft(panSpeed)
          break
        case "right":
          cameraManager.panRight(panSpeed)
          break
        case "up":
          cameraManager.panUp(panSpeed)
          break
        case "down":
          cameraManager.panDown(panSpeed)
          break
        case "forward":
          cameraManager.moveForward(panSpeed)
          break
        case "backward":
          cameraManager.moveBackward(panSpeed)
          break
      }
    }

    // Initial pan
    pan()

    // Continue panning at 60fps
    panIntervalRef.current = window.setInterval(pan, 1000 / 60)
  }

  const handlePanStop = () => {
    setIsPanning(false)
    setPanDirection(null)

    if (panIntervalRef.current !== null) {
      clearInterval(panIntervalRef.current)
      panIntervalRef.current = null
    }
  }

  useEffect(() => {
    const keysPressed = new Set<string>()
    let keyPanInterval: number | null = null

    const onKeyDown = (event: KeyboardEvent) => {
      const manager = cameraManagerRef.current
      if (!manager) return

      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return
      }

      const key = event.key.toLowerCase()

      // Add key to pressed set
      if (["w", "s", "a", "d", "q", "e", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        event.preventDefault()
        keysPressed.add(key)

        // Start continuous panning if not already running
        if (!keyPanInterval) {
          const panSpeed = event.shiftKey ? 1.0 : 0.5

          keyPanInterval = window.setInterval(() => {
            const currentSpeed = event.shiftKey ? 1.0 : 0.5

            keysPressed.forEach((pressedKey) => {
              switch (pressedKey) {
                case "w":
                case "arrowup":
                  manager.panUp(currentSpeed)
                  break
                case "s":
                case "arrowdown":
                  manager.panDown(currentSpeed)
                  break
                case "a":
                case "arrowleft":
                  manager.panLeft(currentSpeed)
                  break
                case "d":
                case "arrowright":
                  manager.panRight(currentSpeed)
                  break
                case "q":
                  manager.moveForward(currentSpeed)
                  break
                case "e":
                  manager.moveBackward(currentSpeed)
                  break
              }
            })
          }, 1000 / 60) // 60fps
        }
      }
    }

    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      keysPressed.delete(key)

      // Stop panning if no keys are pressed
      if (keysPressed.size === 0 && keyPanInterval) {
        clearInterval(keyPanInterval)
        keyPanInterval = null
      }
    }

    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("keyup", onKeyUp)

    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
      if (keyPanInterval) clearInterval(keyPanInterval)
    }
  }, [])

  useEffect(() => {
    return () => {
      if (panIntervalRef.current !== null) {
        clearInterval(panIntervalRef.current)
      }
    }
  }, [])

  return (
    <>
      <TopToolbar
        onAddEntity={() => setManagementOpen(true)}
        onExport={() => {}}
        onImport={() => {}}
        onSave={() => {}}
      />

      <ViewControls cameraManager={cameraManager} />

      <InfoPanel stats={stats} />

      <Legend serviceVisibility={serviceVisibility} onToggleService={handleToggleService} />

      <Controls
        connectionsVisible={connectionsVisible}
        labelsVisible={labelsVisible}
        gridVisible={gridVisible}
        onToggleConnections={() => setConnectionsVisible(!connectionsVisible)}
        onToggleLabels={() => setLabelsVisible(!labelsVisible)}
        onToggleGrid={() => setGridVisible(!gridVisible)}
        onResetView={() => cameraManager?.setExtendedView("orbit")}
        onToggleManagement={() => setManagementOpen(!managementOpen)}
        onPanStart={handlePanStart}
        onPanStop={handlePanStop}
      />

      {managementOpen && (
        <EntityManagement
          entities={Array.from(entities.values()).map((e) => e.data)}
          connections={connections}
          layers={layers}
          onClose={() => setManagementOpen(false)}
          onAddEntity={handleAddEntity}
          onEditEntity={handleEditEntity}
          onDeleteEntity={handleDeleteEntity}
          onAddConnection={handleAddConnection}
        />
      )}

      {detailsOpen && selectedEntity && (
        <DetailsPanel
          entity={selectedEntity}
          connections={connections.filter((c) => c.from === selectedEntity.id || c.to === selectedEntity.id)}
          entities={entities}
          onClose={() => {
            setDetailsOpen(false)
            setSelectedEntity(null)
          }}
          onEdit={() => {
            setDetailsOpen(false)
            setManagementOpen(true)
          }}
          onDelete={() => {
            if (selectedEntity) {
              handleDeleteEntity(selectedEntity.id)
              setDetailsOpen(false)
              setSelectedEntity(null)
            }
          }}
          onFocus={() => {
            if (selectedEntity) {
              handleFocusEntity(selectedEntity.id)
            }
          }}
        />
      )}

      {hoveredEntity && !detailsOpen && (
        <div
          className="fixed pointer-events-none z-50 bg-card/95 backdrop-blur-xl border border-border rounded-lg p-3 shadow-xl"
          style={{
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
          }}
        >
          <div className="font-semibold text-sm">{hoveredEntity.name}</div>
          <div className="text-xs text-muted-foreground mt-1">{hoveredEntity.description}</div>
        </div>
      )}

      <div ref={containerRef} className="w-full h-full" />
    </>
  )
}
