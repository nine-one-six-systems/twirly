import * as THREE from 'three';

export class InteractionManager {
    constructor(camera, renderer, entityManager, connectionManager) {
        this.camera = camera;
        this.renderer = renderer;
        this.entityManager = entityManager;
        this.connectionManager = connectionManager;
        
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        
        this.hoveredEntity = null;
        this.selectedEntity = null;
        this.tooltipElement = null;
        
        this.setupEventListeners();
        this.createTooltip();
    }

    setupEventListeners() {
        // Mouse events
        this.renderer.domElement.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.renderer.domElement.addEventListener('click', (e) => this.onMouseClick(e));
        this.renderer.domElement.addEventListener('dblclick', (e) => this.onMouseDoubleClick(e));
        
        // Touch events for mobile
        this.renderer.domElement.addEventListener('touchstart', (e) => this.onTouchStart(e));
        this.renderer.domElement.addEventListener('touchend', (e) => this.onTouchEnd(e));
    }

    createTooltip() {
        // Create tooltip element if it doesn't exist
        this.tooltipElement = document.getElementById('hover-tooltip');
        if (!this.tooltipElement) {
            this.tooltipElement = document.createElement('div');
            this.tooltipElement.id = 'hover-tooltip';
            this.tooltipElement.style.cssText = `
                position: fixed;
                display: none;
                background: linear-gradient(135deg, rgba(26, 26, 46, 0.98), rgba(10, 10, 10, 0.98));
                border: 1px solid rgba(145, 106, 255, 0.3);
                border-radius: 8px;
                padding: 12px;
                color: white;
                font-size: 13px;
                z-index: 1000;
                pointer-events: none;
                max-width: 280px;
                backdrop-filter: blur(10px);
                box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
            `;
            document.body.appendChild(this.tooltipElement);
        }
    }

    onMouseMove(event) {
        // Update mouse coordinates
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        // Cast ray from camera
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.entityManager.getAllMeshes());
        
        // Handle hover
        if (intersects.length > 0) {
            const entity = intersects[0].object;
            
            // Check if we're hovering a new entity
            if (this.hoveredEntity !== entity) {
                // Unhighlight previous entity
                if (this.hoveredEntity && this.hoveredEntity !== this.selectedEntity) {
                    const id = this.hoveredEntity.userData.id;
                    this.entityManager.unhighlightEntity(id);
                    this.connectionManager.resetConnectionHighlights();
                }
                
                // Highlight new entity
                this.hoveredEntity = entity;
                const entityData = entity.userData;
                
                if (entity !== this.selectedEntity) {
                    this.entityManager.highlightEntity(entityData.id);
                    this.connectionManager.highlightConnectionsForEntity(entityData.id);
                }
                
                // Show tooltip
                this.showTooltip(entityData, event);
                
                // Change cursor
                this.renderer.domElement.style.cursor = 'pointer';
            } else {
                // Update tooltip position
                this.updateTooltipPosition(event);
            }
        } else {
            // No entity under mouse
            if (this.hoveredEntity) {
                // Unhighlight previous entity
                if (this.hoveredEntity !== this.selectedEntity) {
                    const id = this.hoveredEntity.userData.id;
                    this.entityManager.unhighlightEntity(id);
                    this.connectionManager.resetConnectionHighlights();
                }
                
                this.hoveredEntity = null;
                this.hideTooltip();
                this.renderer.domElement.style.cursor = 'default';
            }
        }
    }

    onMouseClick(event) {
        // Prevent selection during camera rotation
        if (event.ctrlKey || event.shiftKey || event.altKey) return;
        
        // Cast ray
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.entityManager.getAllMeshes());
        
        if (intersects.length > 0) {
            const clickedEntity = intersects[0].object;
            
            // Clear previous selection
            if (this.selectedEntity && this.selectedEntity !== clickedEntity) {
                const prevId = this.selectedEntity.userData.id;
                this.entityManager.unhighlightEntity(prevId);
            }
            
            // Select new entity
            this.selectedEntity = clickedEntity;
            const entityData = clickedEntity.userData;
            this.entityManager.selectEntity(entityData.id);
            
            // Create click ripple effect
            this.createClickRipple(clickedEntity);
            
            // Trigger connection pulse
            this.connectionManager.createConnectionPulse(entityData.id);
            
            // Emit selection event (for UI panels to listen)
            this.onEntitySelected(entityData);
        } else {
            // Clicked on empty space - deselect
            if (this.selectedEntity) {
                const id = this.selectedEntity.userData.id;
                this.entityManager.unhighlightEntity(id);
                this.selectedEntity = null;
                this.onEntityDeselected();
            }
        }
    }

    onMouseDoubleClick(event) {
        // Cast ray
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.entityManager.getAllMeshes());
        
        if (intersects.length > 0) {
            const entity = intersects[0].object;
            this.focusOnEntity(entity);
        }
    }

    onTouchStart(event) {
        if (event.touches.length === 1) {
            const touch = event.touches[0];
            this.mouse.x = (touch.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(touch.clientY / window.innerHeight) * 2 + 1;
        }
    }

    onTouchEnd(event) {
        if (event.changedTouches.length === 1) {
            // Treat as click
            this.onMouseClick(event);
        }
    }

    showTooltip(entityData, event) {
        // Determine entity type
        let entityType = 'Entity';
        if (entityData.isProject) entityType = 'Project';
        else if (entityData.isPotential) entityType = 'Potential Client';
        
        // Build tooltip content
        this.tooltipElement.innerHTML = `
            <div style="font-weight: 600; color: #916AFF; margin-bottom: 6px;">
                ${entityData.name}
            </div>
            <div style="color: rgba(255, 255, 255, 0.8); margin-bottom: 4px;">
                ${entityData.description}
            </div>
            <div style="color: rgba(255, 255, 255, 0.6); font-size: 12px;">
                <strong>${entityData.connections || 0}</strong> connections • ${entityType}
            </div>
        `;
        
        // Show and position tooltip
        this.tooltipElement.style.display = 'block';
        this.updateTooltipPosition(event);
    }

    updateTooltipPosition(event) {
        if (!this.tooltipElement) return;
        
        const tooltipWidth = 280;
        const tooltipHeight = 100;
        let left = event.clientX + 15;
        let top = event.clientY - 10;
        
        // Adjust if tooltip would go off screen
        if (left + tooltipWidth > window.innerWidth) {
            left = event.clientX - tooltipWidth - 15;
        }
        if (top + tooltipHeight > window.innerHeight) {
            top = event.clientY - tooltipHeight - 10;
        }
        
        this.tooltipElement.style.left = left + 'px';
        this.tooltipElement.style.top = top + 'px';
    }

    hideTooltip() {
        if (this.tooltipElement) {
            this.tooltipElement.style.display = 'none';
        }
    }

    createClickRipple(mesh) {
        const geometry = new THREE.RingGeometry(0.1, 5, 32);
        const material = new THREE.MeshBasicMaterial({
            color: mesh.material.color,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        
        const ripple = new THREE.Mesh(geometry, material);
        ripple.position.copy(mesh.position);
        ripple.position.y += 0.1;
        ripple.rotation.x = -Math.PI / 2;
        this.entityManager.scene.add(ripple);
        
        // Animate ripple
        const startTime = Date.now();
        const duration = 600;
        
        const animateRipple = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;
            
            if (progress < 1) {
                const scale = 1 + progress * 4;
                ripple.scale.set(scale, scale, 1);
                ripple.material.opacity = 0.8 * (1 - progress);
                requestAnimationFrame(animateRipple);
            } else {
                this.entityManager.scene.remove(ripple);
                ripple.geometry.dispose();
                ripple.material.dispose();
            }
        };
        animateRipple();
    }

    focusOnEntity(entity) {
        // This should trigger camera focus
        // Emit event for camera manager to handle
        if (this.onFocusEntity) {
            this.onFocusEntity(entity);
        }
    }

    // Event callbacks (to be set by main app)
    onEntitySelected(entityData) {
        // Override this in main app
        console.log('Entity selected:', entityData);
    }

    onEntityDeselected() {
        // Override this in main app
        console.log('Entity deselected');
    }

    onFocusEntity(entity) {
        // Override this in main app
        console.log('Focus on entity:', entity.userData);
    }

    setCamera(camera) {
        this.camera = camera;
    }

    dispose() {
        // Remove event listeners
        this.renderer.domElement.removeEventListener('mousemove', this.onMouseMove);
        this.renderer.domElement.removeEventListener('click', this.onMouseClick);
        this.renderer.domElement.removeEventListener('dblclick', this.onMouseDoubleClick);
        
        // Remove tooltip
        if (this.tooltipElement && this.tooltipElement.parentNode) {
            this.tooltipElement.parentNode.removeChild(this.tooltipElement);
        }
    }
}
