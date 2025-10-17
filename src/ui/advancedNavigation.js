import * as THREE from 'three';

export class AdvancedNavigation {
    constructor(app) {
        this.app = app;
        this.camera = app.cameraManager.camera;
        this.controls = app.cameraManager.controls;
        
        // Keyboard navigation state
        this.keyboardControls = {
            panForward: false,
            panBackward: false,
            panLeft: false,
            panRight: false,
            rotateLeft: false,
            rotateRight: false,
            up: false,
            down: false,
            speedBoost: false
        };
        
        // Navigation settings
        this.panSpeed = 0.5;
        this.rotateSpeed = 0.02;
        this.liftSpeed = 0.5;
        this.speedMultiplier = 1;
        
        // Navigation mode
        this.navigationMode = 'orbit'; // orbit, fly, walk
        this.isNavigating = false;
        
        this.init();
    }

    init() {
        this.setupKeyboardControls();
        this.setupNavigationIndicator();
        this.updateNavigationLoop();
    }

    setupKeyboardControls() {
        // Key down
        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('keyup', (e) => this.onKeyUp(e));
    }

    onKeyDown(event) {
        // Don't interfere with input fields
        if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
            return;
        }

        let handled = true;
        
        switch(event.key) {
            // Arrow key navigation
            case 'ArrowUp':
                event.preventDefault();
                this.keyboardControls.panForward = true;
                this.showNavigationIndicator();
                break;
            case 'ArrowDown':
                event.preventDefault();
                this.keyboardControls.panBackward = true;
                this.showNavigationIndicator();
                break;
            case 'ArrowLeft':
                event.preventDefault();
                this.keyboardControls.panLeft = true;
                this.showNavigationIndicator();
                break;
            case 'ArrowRight':
                event.preventDefault();
                this.keyboardControls.panRight = true;
                this.showNavigationIndicator();
                break;
                
            // Rotation with Q/E
            case 'q':
            case 'Q':
                event.preventDefault();
                this.keyboardControls.rotateLeft = true;
                break;
            case 'e':
            case 'E':
                event.preventDefault();
                this.keyboardControls.rotateRight = true;
                break;
                
            // Vertical movement
            case 'PageUp':
                event.preventDefault();
                this.keyboardControls.up = true;
                break;
            case 'PageDown':
                event.preventDefault();
                this.keyboardControls.down = true;
                break;
                
            // Speed modifier
            case 'Shift':
                this.keyboardControls.speedBoost = true;
                this.speedMultiplier = 3;
                break;
                
            // Navigation mode switching
            case 'Tab':
                event.preventDefault();
                this.cycleNavigationMode();
                break;
                
            default:
                handled = false;
        }
        
        if (handled) {
            this.isNavigating = true;
        }
    }

    onKeyUp(event) {
        switch(event.key) {
            case 'ArrowUp': 
                this.keyboardControls.panForward = false; 
                break;
            case 'ArrowDown': 
                this.keyboardControls.panBackward = false; 
                break;
            case 'ArrowLeft': 
                this.keyboardControls.panLeft = false; 
                break;
            case 'ArrowRight': 
                this.keyboardControls.panRight = false; 
                break;
            case 'q':
            case 'Q':
                this.keyboardControls.rotateLeft = false;
                break;
            case 'e':
            case 'E':
                this.keyboardControls.rotateRight = false;
                break;
            case 'PageUp': 
                this.keyboardControls.up = false; 
                break;
            case 'PageDown': 
                this.keyboardControls.down = false; 
                break;
            case 'Shift':
                this.keyboardControls.speedBoost = false;
                this.speedMultiplier = 1;
                break;
        }
        
        // Check if still navigating
        this.isNavigating = Object.values(this.keyboardControls).some(v => v === true);
        if (!this.isNavigating) {
            this.hideNavigationIndicator();
        }
    }

    updateNavigationLoop() {
        const update = () => {
            if (this.isNavigating) {
                this.updateCameraPosition();
            }
            requestAnimationFrame(update);
        };
        update();
    }

    updateCameraPosition() {
        if (!this.controls) return;
        
        const panSpeed = this.panSpeed * this.speedMultiplier;
        const liftSpeed = this.liftSpeed * this.speedMultiplier;
        
        // Get camera direction vectors
        const forward = new THREE.Vector3();
        this.camera.getWorldDirection(forward);
        forward.y = 0;
        forward.normalize();
        
        const right = new THREE.Vector3();
        right.crossVectors(forward, new THREE.Vector3(0, 1, 0));
        right.normalize();
        
        // Horizontal panning with arrow keys
        if (this.keyboardControls.panForward) {
            this.controls.target.addScaledVector(forward, panSpeed);
            this.camera.position.addScaledVector(forward, panSpeed);
        }
        if (this.keyboardControls.panBackward) {
            this.controls.target.addScaledVector(forward, -panSpeed);
            this.camera.position.addScaledVector(forward, -panSpeed);
        }
        if (this.keyboardControls.panLeft) {
            this.controls.target.addScaledVector(right, -panSpeed);
            this.camera.position.addScaledVector(right, -panSpeed);
        }
        if (this.keyboardControls.panRight) {
            this.controls.target.addScaledVector(right, panSpeed);
            this.camera.position.addScaledVector(right, panSpeed);
        }
        
        // Rotation with Q/E
        if (this.keyboardControls.rotateLeft) {
            const spherical = new THREE.Spherical();
            spherical.setFromVector3(
                this.camera.position.clone().sub(this.controls.target)
            );
            spherical.theta += this.rotateSpeed * this.speedMultiplier;
            this.camera.position.setFromSpherical(spherical).add(this.controls.target);
        }
        if (this.keyboardControls.rotateRight) {
            const spherical = new THREE.Spherical();
            spherical.setFromVector3(
                this.camera.position.clone().sub(this.controls.target)
            );
            spherical.theta -= this.rotateSpeed * this.speedMultiplier;
            this.camera.position.setFromSpherical(spherical).add(this.controls.target);
        }
        
        // Vertical movement
        if (this.keyboardControls.up) {
            this.camera.position.y += liftSpeed;
            this.controls.target.y += liftSpeed * 0.5;
        }
        if (this.keyboardControls.down) {
            this.camera.position.y -= liftSpeed;
            this.controls.target.y -= liftSpeed * 0.5;
        }
        
        // Update controls
        this.controls.update();
    }

    cycleNavigationMode() {
        const modes = ['orbit', 'fly', 'walk'];
        const currentIndex = modes.indexOf(this.navigationMode);
        this.navigationMode = modes[(currentIndex + 1) % modes.length];
        
        // Update indicator
        this.updateNavigationModeDisplay();
        
        // Apply mode-specific settings
        switch(this.navigationMode) {
            case 'orbit':
                this.controls.enableRotate = true;
                this.panSpeed = 0.5;
                break;
            case 'fly':
                this.controls.enableRotate = true;
                this.panSpeed = 1.0;
                break;
            case 'walk':
                this.controls.enableRotate = false;
                this.panSpeed = 0.3;
                // Keep camera at ground level
                this.camera.position.y = Math.min(this.camera.position.y, 10);
                break;
        }
    }

    setupNavigationIndicator() {
        // Check if indicator already exists
        let indicator = document.getElementById('nav-indicator');
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.id = 'nav-indicator';
            indicator.className = 'nav-indicator';
            indicator.innerHTML = `
                <div class="nav-mode">Navigate: Arrow Keys</div>
                <div class="nav-hint">Shift = Fast | Q/E = Rotate | Tab = Mode</div>
            `;
            indicator.style.cssText = `
                position: fixed;
                top: 80px;
                left: 50%;
                transform: translateX(-50%);
                background: rgba(26, 26, 46, 0.9);
                border: 1px solid rgba(145, 106, 255, 0.3);
                border-radius: 8px;
                padding: 8px 16px;
                color: white;
                font-size: 12px;
                text-align: center;
                z-index: 1000;
                display: none;
                pointer-events: none;
            `;
            document.body.appendChild(indicator);
        }
        this.navIndicator = indicator;
    }

    showNavigationIndicator() {
        if (this.navIndicator) {
            this.navIndicator.style.display = 'block';
            this.navIndicator.style.animation = 'fadeIn 0.3s ease';
        }
    }

    hideNavigationIndicator() {
        if (this.navIndicator) {
            this.navIndicator.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => {
                if (this.navIndicator) {
                    this.navIndicator.style.display = 'none';
                }
            }, 300);
        }
    }

    updateNavigationModeDisplay() {
        if (this.navIndicator) {
            const modeText = this.navigationMode.charAt(0).toUpperCase() + this.navigationMode.slice(1);
            this.navIndicator.querySelector('.nav-mode').textContent = `Mode: ${modeText}`;
            
            // Flash the indicator to show mode change
            this.showNavigationIndicator();
            setTimeout(() => {
                if (!this.isNavigating) {
                    this.hideNavigationIndicator();
                }
            }, 2000);
        }
    }
}
