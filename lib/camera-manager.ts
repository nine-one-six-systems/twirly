export class CameraManager {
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

  // Pan controls - move camera left/right/up/down
  panLeft(distance = 5) {
    const direction = new this.THREE.Vector3()
    this.camera.getWorldDirection(direction)

    // Get the right vector (perpendicular to view direction)
    const right = new this.THREE.Vector3()
    right.crossVectors(this.camera.up, direction).normalize()

    // Move camera and target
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

  // Depth controls - move camera forward/backward along view direction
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
