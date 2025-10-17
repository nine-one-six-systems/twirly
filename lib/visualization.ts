import { type Layer, type Entity, type Connection, sectorColors } from "./ecosystem-data"

export function createRings(scene: any, layers: Layer[], THREE: any) {
  layers.forEach((layer) => {
    const innerRadius = layer.radius.inner
    const outerRadius = layer.radius.outer

    const ringShape = new THREE.Shape()
    ringShape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false)

    if (innerRadius > 0) {
      const hole = new THREE.Path()
      hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true)
      ringShape.holes.push(hole)
    }

    const geometry = new THREE.ExtrudeGeometry(ringShape, {
      depth: 1.5,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.3,
      bevelThickness: 0.2,
    })

    const material = new THREE.MeshPhongMaterial({
      color: layer.color,
      transparent: true,
      opacity: 0.35,
      emissive: layer.color,
      emissiveIntensity: 0.15,
      side: THREE.DoubleSide,
    })

    const ring = new THREE.Mesh(geometry, material)
    ring.rotation.x = -Math.PI / 2
    ring.position.y = layer.height
    ring.receiveShadow = true
    ring.castShadow = true
    scene.add(ring)

    if (innerRadius > 0) {
      const innerEdgeGeometry = new THREE.TorusGeometry(innerRadius, 0.4, 8, 64)
      const innerEdgeMaterial = new THREE.MeshPhongMaterial({
        color: layer.color,
        emissive: layer.color,
        emissiveIntensity: 0.7,
        transparent: true,
        opacity: 0.8,
      })
      const innerEdge = new THREE.Mesh(innerEdgeGeometry, innerEdgeMaterial)
      innerEdge.rotation.x = Math.PI / 2
      innerEdge.position.y = layer.height + 0.8
      scene.add(innerEdge)
    }

    const outerEdgeGeometry = new THREE.TorusGeometry(outerRadius, 0.5, 8, 64)
    const outerEdgeMaterial = new THREE.MeshPhongMaterial({
      color: layer.color,
      emissive: layer.color,
      emissiveIntensity: 0.8,
      transparent: true,
      opacity: 0.85,
    })
    const outerEdge = new THREE.Mesh(outerEdgeGeometry, outerEdgeMaterial)
    outerEdge.rotation.x = Math.PI / 2
    outerEdge.position.y = layer.height + 0.8
    scene.add(outerEdge)
  })
}

export function createEntities(scene: any, layers: Layer[], THREE: any) {
  const entities = new Map()

  layers.forEach((layer) => {
    layer.entities.forEach((entity) => {
      const entityData = createSingleEntity(scene, entity, layer, [], THREE)
      entities.set(entity.id, entityData)
    })
  })

  return entities
}

export function createSingleEntity(scene: any, entity: Entity, layer: Layer, connections: Connection[], THREE: any) {
  const actualRadius = layer.radius.inner + (layer.radius.outer - layer.radius.inner) * entity.radius
  const radians = (entity.angle * Math.PI) / 180
  const x = Math.cos(radians) * actualRadius
  const z = Math.sin(radians) * actualRadius

  const connectionCount = connections.filter((c) => c.from === entity.id || c.to === entity.id).length
  const height = 3 + connectionCount * 0.5

  const geometry = new THREE.CylinderGeometry(1.8, 2, height, 8)

  let material
  if (entity.isProject) {
    material = createStripedMaterial(sectorColors[entity.sector as keyof typeof sectorColors], THREE)
  } else if (entity.isPotential) {
    material = createPotentialMaterial(sectorColors[entity.sector as keyof typeof sectorColors], THREE)
  } else {
    material = new THREE.MeshPhongMaterial({
      color: sectorColors[entity.sector as keyof typeof sectorColors],
      emissive: sectorColors[entity.sector as keyof typeof sectorColors],
      emissiveIntensity: 0.05,
    })
  }

  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(x, layer.height + height / 2, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  mesh.userData = entity

  const glowGeometry = new THREE.CylinderGeometry(2.2, 2.4, height * 0.9, 8)
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: sectorColors[entity.sector as keyof typeof sectorColors],
    transparent: true,
    opacity: 0.1,
  })
  const glow = new THREE.Mesh(glowGeometry, glowMaterial)
  mesh.add(glow)

  const label = createLabel(entity.name, sectorColors[entity.sector as keyof typeof sectorColors], THREE)
  label.position.y = height / 2 + 2
  mesh.add(label)

  scene.add(mesh)

  return { mesh, data: entity, label, layer }
}

function createStripedMaterial(color: number, THREE: any) {
  return new THREE.MeshPhongMaterial({
    color: color,
    emissive: color,
    emissiveIntensity: 0.1,
    transparent: true,
    opacity: 0.9,
  })
}

function createPotentialMaterial(color: number, THREE: any) {
  return new THREE.MeshPhongMaterial({
    color: color,
    emissive: color,
    emissiveIntensity: 0.15,
    transparent: true,
    opacity: 0.85,
  })
}

function createLabel(text: string, color: number, THREE: any) {
  console.log("[v0] Creating label for:", text, "with color:", color)

  const canvas = document.createElement("canvas")
  const context = canvas.getContext("2d")!
  canvas.width = 512
  canvas.height = 128

  const x = 10
  const y = 10
  const width = canvas.width - 20
  const height = canvas.height - 20
  const radius = 12

  // Clear canvas first
  context.clearRect(0, 0, canvas.width, canvas.height)

  context.beginPath()
  context.moveTo(x + radius, y)
  context.lineTo(x + width - radius, y)
  context.quadraticCurveTo(x + width, y, x + width, y + radius)
  context.lineTo(x + width, y + height - radius)
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  context.lineTo(x + radius, y + height)
  context.quadraticCurveTo(x, y + height, x, y + height - radius)
  context.lineTo(x, y + radius)
  context.quadraticCurveTo(x, y, x + radius, y)
  context.closePath()

  context.fillStyle = "rgba(255, 255, 255, 0.95)"
  context.fill()

  context.strokeStyle = "rgba(0, 0, 0, 0.15)"
  context.lineWidth = 2
  context.stroke()

  context.font = "bold 36px -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif"
  const metrics = context.measureText(text)
  console.log("[v0] Text metrics for", text, ":", metrics.width, "canvas width:", canvas.width)

  context.fillStyle = "#1a1a1a"
  context.textAlign = "center"
  context.textBaseline = "middle"
  context.fillText(text, canvas.width / 2, canvas.height / 2)

  console.log("[v0] Text drawn at:", canvas.width / 2, canvas.height / 2)

  // Force canvas to flush all drawing operations - multiple methods
  context.save()
  context.restore()
  
  // Force a read operation to ensure canvas has committed all drawing
  const imageData = context.getImageData(0, 0, 1, 1)

  // Create an Image from the canvas to ensure rendering is complete
  const img = new Image()
  img.src = canvas.toDataURL()

  // Create texture from canvas directly (not from image)
  const texture = new THREE.CanvasTexture(canvas)
  
  // Critical: Set these BEFORE needsUpdate
  texture.minFilter = THREE.LinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.wrapS = THREE.ClampToEdgeWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping
  texture.generateMipmaps = false
  texture.colorSpace = THREE.SRGBColorSpace
  
  // Now trigger update
  texture.needsUpdate = true

  const spriteMaterial = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    alphaTest: 0.01,
    sizeAttenuation: false,
  })

  const sprite = new THREE.Sprite(spriteMaterial)
  sprite.scale.set(8, 2, 1)

  // Force immediate material update
  spriteMaterial.needsUpdate = true

  // Additional texture synchronization on next frame
  requestAnimationFrame(() => {
    texture.needsUpdate = true
    spriteMaterial.needsUpdate = true
  })

  console.log("[v0] Label sprite created for", text, "with scale:", sprite.scale, "texture size:", texture.image?.width, "x", texture.image?.height)

  return sprite
}

export function createConnections(scene: any, connections: Connection[], entities: Map<string, any>, THREE: any) {
  const typeColors = {
    financial: 0xffd700,
    data: 0x00e5ff,
    services: 0xb388ff,
    community: 0x69f0ae,
  }

  const lines: any[] = []

  connections.forEach((conn) => {
    const lineData = createSingleConnection(scene, conn, entities, THREE)
    if (lineData) lines.push(lineData)
  })

  return lines
}

export function createSingleConnection(scene: any, conn: Connection, entities: Map<string, any>, THREE: any) {
  const from = entities.get(conn.from)
  const to = entities.get(conn.to)

  if (!from || !to) return null

  const typeColors = {
    financial: 0xffd700, // Gold
    data: 0x00e5ff, // Cyan
    services: 0xb388ff, // Purple
    community: 0x69f0ae, // Green
  }

  const fromPos = from.mesh.position
  const toPos = to.mesh.position

  const midPoint = new THREE.Vector3(
    (fromPos.x + toPos.x) / 2,
    Math.max(fromPos.y, toPos.y) + 8,
    (fromPos.z + toPos.z) / 2,
  )

  const curve = new THREE.QuadraticBezierCurve3(fromPos, midPoint, toPos)
  const points = curve.getPoints(32)
  const geometry = new THREE.BufferGeometry().setFromPoints(points)

  const material = new THREE.LineBasicMaterial({
    color: typeColors[conn.type as keyof typeof typeColors] || 0x666666,
    transparent: true,
    opacity: Math.max(conn.strength * 0.8, 0.5),
    linewidth: 2,
  })

  const line = new THREE.Line(geometry, material)
  line.userData = conn
  scene.add(line)

  const tubeGeometry = new THREE.TubeGeometry(curve, 32, 0.15, 8, false)
  const tubeMaterial = new THREE.MeshBasicMaterial({
    color: typeColors[conn.type as keyof typeof typeColors] || 0x666666,
    transparent: true,
    opacity: Math.max(conn.strength * 0.6, 0.4),
  })
  const tube = new THREE.Mesh(tubeGeometry, tubeMaterial)
  tube.userData = conn
  scene.add(tube)

  return { line, tube }
}
