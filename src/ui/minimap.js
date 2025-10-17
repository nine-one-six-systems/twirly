import * as THREE from 'three';

export class Minimap {
    constructor(app) {
        this.app = app;
        this.scene = app.sceneManager.scene;
        this.mainCamera = app.cameraManager.camera;
        
        // Minimap elements
        this.canvas = null;
        this.renderer = null;
        this.camera = null;
        
        // Viewport indicator
        this.viewportIndicator = null;
        
        // Settings
        this.size = 200;
        this.frustumSize = 150;
        
        this.init();
    }

    init() {
        this.createMinimapCanvas();
        this.setupMinimapCamera();
        this.setupMinimapRenderer();
        this.createViewportIndicator();
        this.setupEventListeners();
        
        // Start rendering
        this.render();
    }

    createMinimapCanvas() {
        // Check if canvas already exists
        this.canvas = document.getElementById('minimap');
        if (!this.canvas) {
            this.canvas = document.createElement('canvas');
            this.canvas.id = 'minimap';
            this.canvas.className = 'minimap';
            this.canvas.style.cssText = `
                position: fixed;
                bottom: 20px;
                right: 20px;
                width: ${this.size}px;
                height: ${this.size}px;
                background: rgba(0, 0, 0, 0.8);
                border: 2px solid rgba(145, 106, 255, 0.3);
                border-radius: 8px;
                z-index: 101;
                cursor: pointer;
                transition: all 0.3s;
            `;
            
            // Add hover effect
            this.canvas.addEventListener('mouseenter', () => {
                this.canvas.style.borderColor = 'rgba(145, 106, 255, 0.6)';
                this.canvas.style.transform = 'scale(1.05)';
            });
            
            this.canvas.addEventListener('mouseleave', () => {
                this.canvas.style.borderColor = 'rgba(145, 106, 255, 0.3)';
                this.canvas.style.transform = 'scale(1)';
            });
            
            document.body.appendChild(this.canvas);
        }
    }

    setupMinimapCamera() {
        // Orthographic camera for top-down view
        const aspect = 1;
        this.camera = new THREE.OrthographicCamera(
            -this.frustumSize / 2, 
            this.frustumSize / 2,
            this.frustumSize / 2, 
            -this.frustumSize / 2,
            0.1, 
            500
        );
        
        // Position camera above looking down
        this.camera.position.set(0, 200, 0);
        this.camera.lookAt(0, 0, 0);
        
        // Disable auto-update to prevent conflicts
        this.camera.matrixAutoUpdate = true;
    }

    setupMinimapRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true
        });
        
        this.renderer.setSize(this.size, this.size);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        // Set clear color with transparency
        this.renderer.setClearColor(0x000000, 0.5);
    }

    createViewportIndicator() {
        // Create a visual indicator for the main camera's view frustum
        const geometry = new THREE.BufferGeometry();
        const material = new THREE.LineBasicMaterial({
            color: 0xFFFFFF,
            opacity: 0.8,
            transparent: true
        });
        
        this.viewportIndicator = new THREE.Line(geometry, material);
        // Don't add to scene yet, we'll update it dynamically
    }

    setupEventListeners() {
        // Click to navigate
        this.canvas.addEventListener('click', (e) => this.onMinimapClick(e));
        
        // Mouse move for hover preview
        this.canvas.addEventListener('mousemove', (e) => this.onMinimapHover(e));
        
        // Touch support for mobile
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            const mockEvent = {
                clientX: touch.clientX,
                clientY: touch.clientY,
                target: this.canvas
            };
            this.onMinimapClick(mockEvent);
        });
    }

    onMinimapClick(event) {
        const rect = this.canvas.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        
        // Convert minimap coordinates to world coordinates
        const worldX = x * (this.frustumSize / 2);
        const worldZ = y * (this.frustumSize / 2);
        
        // Animate camera to clicked position
        this.app.cameraManager.animateToPosition(
            new THREE.Vector3(
                worldX + this.mainCamera.position.x - this.app.cameraManager.controls.target.x,
                this.mainCamera.position.y,
                worldZ + this.mainCamera.position.z - this.app.cameraManager.controls.target.z
            ),
            new THREE.Vector3(worldX, 0, worldZ),
            500
        );
        
        // Visual feedback
        this.createClickRipple(x, y);
    }

    onMinimapHover(event) {
        const rect = this.canvas.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        
        // Update cursor style based on position
        this.canvas.style.cursor = 'crosshair';
        
        // Could add preview indicator here
    }

    createClickRipple(x, y) {
        // Create a visual ripple effect at click position
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            left: ${(x + 1) * 50}%;
            top: ${(-y + 1) * 50}%;
            width: 20px;
            height: 20px;
            background: radial-gradient(circle, rgba(145, 106, 255, 0.8), transparent);
            border-radius: 50%;
            transform: translate(-50%, -50%) scale(0);
            pointer-events: none;
            z-index: 1000;
        `;
        
        // Add to canvas container
        const container = this.canvas.parentElement || document.body;
        const canvasRect = this.canvas.getBoundingClientRect();
        ripple.style.left = `${canvasRect.left + (x + 1) * this.size / 2}px`;
        ripple.style.top = `${canvasRect.top + (-y + 1) * this.size / 2}px`;
        ripple.style.position = 'fixed';
        
        container.appendChild(ripple);
        
        // Animate ripple
        requestAnimationFrame(() => {
            ripple.style.transition = 'transform 0.5s ease-out, opacity 0.5s ease-out';
            ripple.style.transform = 'translate(-50%, -50%) scale(3)';
            ripple.style.opacity = '0';
        });
        
        // Remove after animation
        setTimeout(() => ripple.remove(), 500);
    }

    render() {
        if (!this.renderer || !this.camera) return;
        
        // Create a simplified scene for minimap
        const minimapScene = new THREE.Scene();
        
        // Add simplified representations of main scene objects
        this.addSimplifiedObjects(minimapScene);
        
        // Add camera position indicator
        this.addCameraIndicator(minimapScene);
        
        // Render minimap
        this.renderer.render(minimapScene, this.camera);
        
        // Continue rendering
        requestAnimationFrame(() => this.render());
    }

    addSimplifiedObjects(minimapScene) {
        // Add rings (simplified)
        if (this.app.ringManager) {
            this.app.ecosystemData.layers.forEach(layer => {
                if (layer.height >= 0) {  // Only show main layers
                    const ringGeometry = new THREE.RingGeometry(
                        layer.radius.inner * 0.8,
                        layer.radius.outer * 0.8,
                        32
                    );
                    const ringMaterial = new THREE.MeshBasicMaterial({
                        color: 0x916AFF,
                        opacity: 0.3,
                        transparent: true
                    });
                    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
                    ring.rotation.x = -Math.PI / 2;
                    minimapScene.add(ring);
                }
            });
        }
        
        // Add entities as dots
        if (this.app.entityManager) {
            Object.values(this.app.entityManager.entities).forEach(entity => {
                const dotGeometry = new THREE.CircleGeometry(1.5, 8);
                const dotMaterial = new THREE.MeshBasicMaterial({
                    color: this.app.sectorColors[entity.data.sector] || 0xFFFFFF,
                    opacity: 0.8,
                    transparent: true
                });
                const dot = new THREE.Mesh(dotGeometry, dotMaterial);
                dot.position.set(
                    entity.mesh.position.x * 0.8,
                    0,
                    entity.mesh.position.z * 0.8
                );
                dot.rotation.x = -Math.PI / 2;
                minimapScene.add(dot);
            });
        }
    }

    addCameraIndicator(minimapScene) {
        // Add main camera position and view direction
        const cameraPos = this.app.cameraManager.controls.target;
        
        // Camera position dot
        const cameraGeometry = new THREE.CircleGeometry(2, 3);
        const cameraMaterial = new THREE.MeshBasicMaterial({
            color: 0xFFFF00,
            opacity: 1
        });
        const cameraDot = new THREE.Mesh(cameraGeometry, cameraMaterial);
        cameraDot.position.set(cameraPos.x * 0.8, 1, cameraPos.z * 0.8);
        cameraDot.rotation.x = -Math.PI / 2;
        minimapScene.add(cameraDot);
        
        // View frustum lines
        const frustumPoints = this.calculateFrustumPoints();
        const frustumGeometry = new THREE.BufferGeometry().setFromPoints(frustumPoints);
        const frustumMaterial = new THREE.LineBasicMaterial({
            color: 0xFFFF00,
            opacity: 0.5,
            transparent: true
        });
        const frustumLines = new THREE.Line(frustumGeometry, frustumMaterial);
        minimapScene.add(frustumLines);
    }

    calculateFrustumPoints() {
        const points = [];
        const target = this.app.cameraManager.controls.target;
        const camera = this.mainCamera;
        
        // Simplified frustum visualization
        const fov = camera.fov * Math.PI / 180;
        const distance = 30; // Fixed distance for visualization
        const width = Math.tan(fov / 2) * distance;
        
        // Get camera direction
        const direction = new THREE.Vector3();
        camera.getWorldDirection(direction);
        direction.y = 0;
        direction.normalize();
        
        // Calculate frustum corners
        const right = new THREE.Vector3();
        right.crossVectors(direction, new THREE.Vector3(0, 1, 0));
        
        // Center point (camera target)
        points.push(new THREE.Vector3(target.x * 0.8, 0, target.z * 0.8));
        
        // Far left corner
        const farLeft = target.clone()
            .add(direction.clone().multiplyScalar(distance))
            .add(right.clone().multiplyScalar(-width));
        points.push(new THREE.Vector3(farLeft.x * 0.8, 0, farLeft.z * 0.8));
        
        // Back to center
        points.push(new THREE.Vector3(target.x * 0.8, 0, target.z * 0.8));
        
        // Far right corner
        const farRight = target.clone()
            .add(direction.clone().multiplyScalar(distance))
            .add(right.clone().multiplyScalar(width));
        points.push(new THREE.Vector3(farRight.x * 0.8, 0, farRight.z * 0.8));
        
        return points;
    }

    setPosition(position) {
        // Update minimap position
        if (this.canvas) {
            switch(position) {
                case 'bottom-right':
                    this.canvas.style.bottom = '20px';
                    this.canvas.style.right = '20px';
                    this.canvas.style.left = 'auto';
                    this.canvas.style.top = 'auto';
                    break;
                case 'bottom-left':
                    this.canvas.style.bottom = '20px';
                    this.canvas.style.left = '20px';
                    this.canvas.style.right = 'auto';
                    this.canvas.style.top = 'auto';
                    break;
                case 'top-right':
                    this.canvas.style.top = '80px';
                    this.canvas.style.right = '20px';
                    this.canvas.style.left = 'auto';
                    this.canvas.style.bottom = 'auto';
                    break;
                case 'top-left':
                    this.canvas.style.top = '80px';
                    this.canvas.style.left = '20px';
                    this.canvas.style.right = 'auto';
                    this.canvas.style.bottom = 'auto';
                    break;
            }
        }
    }

    toggle() {
        if (this.canvas) {
            const isVisible = this.canvas.style.display !== 'none';
            this.canvas.style.display = isVisible ? 'none' : 'block';
        }
    }

    dispose() {
        if (this.renderer) {
            this.renderer.dispose();
        }
        if (this.canvas && this.canvas.parentElement) {
            this.canvas.remove();
        }
    }
}
