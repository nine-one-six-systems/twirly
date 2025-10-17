import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

export class CameraManager {
    constructor(renderer) {
        this.camera = null;
        this.controls = null;
        this.renderer = renderer;
        this.views = {
            orbit: { position: [60, 20, 60], target: [0, 0, 0] },
            top: { position: [0, 100, 0], target: [0, 0, 0] },
            side: { position: [100, 0, 0], target: [0, 0, 0] },
            perspective: { position: [80, 40, 80], target: [0, 0, 0] }
        };
        this.currentView = 'orbit';
    }

    init() {
        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(60, 20, 60);
        
        // Setup controls
        this.setupControls();
        
        return this.camera;
    }

    setupControls() {
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.08;
        this.controls.maxPolarAngle = Math.PI;
        this.controls.minDistance = 10;
        this.controls.maxDistance = 200;
        this.controls.target.set(0, 0, 0);
        this.controls.panSpeed = 0.8;
        this.controls.rotateSpeed = 0.5;
        this.controls.zoomSpeed = 1.2;
        
        // Enable momentum on release
        this.controls.enablePan = true;
        this.controls.screenSpacePanning = true;
        
        // Custom zoom handling
        this.controls.mouseButtons = {
            LEFT: THREE.MOUSE.ROTATE,
            MIDDLE: THREE.MOUSE.DOLLY,
            RIGHT: THREE.MOUSE.PAN
        };
    }

    setView(viewName) {
        if (!this.views[viewName]) return;
        
        const view = this.views[viewName];
        this.currentView = viewName;
        
        // Animate camera transition
        this.animateCamera(
            view.position,
            view.target,
            1000 // Duration in ms
        );
    }

    animateCamera(newPosition, newTarget, duration = 1000) {
        const startPosition = this.camera.position.clone();
        const startTarget = this.controls.target.clone();
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function
            const eased = this.easeInOutCubic(progress);
            
            // Interpolate position
            this.camera.position.lerpVectors(
                startPosition,
                new THREE.Vector3(...newPosition),
                eased
            );
            
            // Interpolate target
            this.controls.target.lerpVectors(
                startTarget,
                new THREE.Vector3(...newTarget),
                eased
            );
            
            this.controls.update();
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        animate();
    }

    easeInOutCubic(t) {
        return t < 0.5
            ? 4 * t * t * t
            : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    focusOnObject(object, distance = 50) {
        if (!object) return;
        
        const box = new THREE.Box3().setFromObject(object);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        
        const maxDim = Math.max(size.x, size.y, size.z);
        const fov = this.camera.fov * (Math.PI / 180);
        const cameraDistance = Math.abs(maxDim / Math.sin(fov / 2)) + distance;
        
        const direction = this.camera.position.clone()
            .sub(this.controls.target)
            .normalize()
            .multiplyScalar(cameraDistance);
        
        const newPosition = center.clone().add(direction);
        
        this.animateCamera(
            [newPosition.x, newPosition.y, newPosition.z],
            [center.x, center.y, center.z],
            800
        );
    }

    update() {
        if (this.controls) {
            this.controls.update();
        }
    }

    handleResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
    }

    getCamera() {
        return this.camera;
    }

    getControls() {
        return this.controls;
    }
    
    // Extended view support for advanced navigation
    setExtendedView(viewName) {
        switch(viewName) {
            case 'orbit':
                this.animateCamera([60, 20, 60], [0, 0, 0], 1000);
                break;
            case 'top':
                this.animateCamera([0, 120, 1], [0, 0, 0], 1000);
                break;
            case 'bottom':
                this.animateCamera([0, -120, 1], [0, 0, 0], 1000);
                break;
            case 'isometric':
                this.animateCamera([70, 50, 70], [0, 0, 0], 1000);
                break;
            case 'side':
                this.animateCamera([100, 20, 0], [0, 0, 0], 1000);
                break;
        }
    }
    
    // Animate to specific position and target (used by minimap)
    animateToPosition(position, target, duration = 500) {
        if (position instanceof THREE.Vector3) {
            this.animateCamera(
                [position.x, position.y, position.z],
                [target.x, target.y, target.z],
                duration
            );
        } else {
            this.animateCamera(position, target, duration);
        }
    }
    
    // Reset view to default
    resetView() {
        this.setExtendedView('orbit');
        this.controls.reset();
    }
}
