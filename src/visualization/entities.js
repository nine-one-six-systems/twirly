import * as THREE from 'three';

export class EntityManager {
    constructor(scene, sectorColors) {
        this.scene = scene;
        this.sectorColors = sectorColors;
        this.entities = {};
        this.entityMeshes = [];
        this.labels = [];
        this.entityGroup = new THREE.Group();
        this.scene.add(this.entityGroup);
    }

    // Helper function to calculate position in ring
    positionInRing(angle, radius, layerRadius) {
        const angleRad = (angle * Math.PI) / 180;
        const r = layerRadius.inner + (layerRadius.outer - layerRadius.inner) * radius;
        return {
            x: Math.cos(angleRad) * r,
            z: Math.sin(angleRad) * r
        };
    }

    // Create striped material for projects
    createStripedMaterial(color) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 64;
        canvas.height = 64;
        
        // Create striped pattern
        const stripeWidth = 8;
        const colorHex = '#' + color.toString(16).padStart(6, '0');
        
        for (let i = 0; i < canvas.width; i += stripeWidth * 2) {
            // Base color
            context.fillStyle = colorHex;
            context.fillRect(i, 0, stripeWidth, canvas.height);
            
            // Darker stripe
            context.fillStyle = 'rgba(0, 0, 0, 0.3)';
            context.fillRect(i + stripeWidth, 0, stripeWidth, canvas.height);
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(4, 4);
        
        return new THREE.MeshPhongMaterial({
            map: texture,
            emissive: color,
            emissiveIntensity: 0.05
        });
    }

    // Create dotted material for potential clients
    createPotentialClientMaterial(color) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 64;
        canvas.height = 64;
        
        // Base color
        const colorHex = '#' + color.toString(16).padStart(6, '0');
        context.fillStyle = colorHex;
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        // Add black dots
        context.fillStyle = 'black';
        const dotSize = 3;
        const spacing = 12;
        
        for (let x = spacing; x < canvas.width; x += spacing) {
            for (let y = spacing; y < canvas.height; y += spacing) {
                context.beginPath();
                context.arc(x, y, dotSize, 0, Math.PI * 2);
                context.fill();
            }
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(2, 2);
        
        return new THREE.MeshPhongMaterial({
            map: texture,
            emissive: color,
            emissiveIntensity: 0.05
        });
    }

    // Create text label for entity
    createLabel(text, color) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 512;
        canvas.height = 128;
        
        // Clear canvas first
        context.clearRect(0, 0, canvas.width, canvas.height);
        
        // Create background with rounded corners
        const padding = 16;
        const cornerRadius = 12;
        const bgColor = 'rgba(0, 0, 0, 0.8)';
        const borderColor = '#' + color.toString(16).padStart(6, '0');
        
        // Draw background
        context.fillStyle = bgColor;
        context.beginPath();
        context.roundRect(padding, padding, canvas.width - padding * 2, canvas.height - padding * 2, cornerRadius);
        context.fill();
        
        // Draw border
        context.strokeStyle = borderColor;
        context.lineWidth = 2;
        context.stroke();
        
        // Draw text with shadow for better visibility
        context.font = 'Bold 28px Inter, sans-serif';
        context.fillStyle = '#FFFFFF';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        
        // Add text shadow
        context.shadowColor = 'rgba(0, 0, 0, 0.8)';
        context.shadowBlur = 4;
        context.shadowOffsetX = 2;
        context.shadowOffsetY = 2;
        
        context.fillText(text, canvas.width / 2, canvas.height / 2);
        
        // Reset shadow properties
        context.shadowColor = 'transparent';
        context.shadowBlur = 0;
        context.shadowOffsetX = 0;
        context.shadowOffsetY = 0;
        
        // Force canvas to flush all drawing operations
        context.save();
        context.restore();
        
        // Force a read operation to ensure canvas has committed all drawing
        const imageData = context.getImageData(0, 0, 1, 1);
        
        // Create an Image from the canvas to ensure rendering is complete
        const img = new Image();
        img.src = canvas.toDataURL();
        
        // Create texture from canvas directly
        const texture = new THREE.CanvasTexture(canvas);
        
        // Critical: Set these BEFORE needsUpdate
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.wrapS = THREE.ClampToEdgeWrapping;
        texture.wrapT = THREE.ClampToEdgeWrapping;
        texture.generateMipmaps = false;
        texture.colorSpace = THREE.SRGBColorSpace;
        
        // Now trigger update
        texture.needsUpdate = true;
        
        const spriteMaterial = new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            depthTest: false,
            alphaTest: 0.01,
            sizeAttenuation: false
        });
        
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.scale.set(8, 2, 1);
        
        // Force immediate material update
        spriteMaterial.needsUpdate = true;
        
        // Additional texture synchronization on next frame
        requestAnimationFrame(() => {
            texture.needsUpdate = true;
            spriteMaterial.needsUpdate = true;
        });
        
        return sprite;
    }

    createEntity(entityData, layer, connections = []) {
        const { id, name, description, sector, angle, radius, isProject, isPotential } = entityData;
        
        // Calculate position in ring
        const pos = this.positionInRing(angle, radius, layer.radius);
        
        // Calculate height based on connections
        const connectionCount = connections.filter(c => 
            c.from === id || c.to === id
        ).length;
        const height = Math.min(2 + connectionCount * 1.5, 15);
        
        // Determine base diameter based on layer
        const isServiceEntity = layer.height < 0;
        const layerIndex = Math.abs(layer.height) / 10; // Approximate layer index
        const baseDiameter = isServiceEntity ? 1.5 :
                           layerIndex === 0 ? 3.5 :
                           layerIndex === 1 ? 3.0 :
                           layerIndex === 2 ? 2.5 :
                           layerIndex === 3 ? 2.0 :
                           2.0;
        
        // Create cylinder geometry
        const geometry = new THREE.CylinderGeometry(
            baseDiameter * 0.9, // top
            baseDiameter,       // bottom
            height,
            8 // segments for performance
        );
        
        // Use different materials based on entity type
        const color = this.sectorColors[sector] || 0x888888;
        let material;
        if (isProject) {
            material = this.createStripedMaterial(color);
        } else if (isPotential) {
            material = this.createPotentialClientMaterial(color);
        } else {
            material = new THREE.MeshPhongMaterial({
                color: color,
                emissive: color,
                emissiveIntensity: 0.05
            });
        }
        
        // Create mesh
        const mesh = new THREE.Mesh(geometry, material);
        const isLowerBand = layer.height < 0;
        const yPosition = layer.height + height/2;
        mesh.position.set(pos.x, yPosition, pos.z);
        
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { 
            ...entityData, 
            connections: connectionCount, 
            isLowerBand: isLowerBand,
            layer: layer.name
        };
        
        // Add subtle glow
        const glowGeometry = new THREE.CylinderGeometry(
            baseDiameter * 1.1, 
            baseDiameter * 1.2, 
            height * 0.9, 
            8
        );
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.1
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        mesh.add(glow);
        
        // Create label
        const label = this.createLabel(name, color);
        const labelY = height/2 + 2; // Above entity
        label.position.y = labelY;
        mesh.add(label);
        this.labels.push(label);
        
        // Store entity data
        this.entities[id] = {
            data: entityData,
            mesh: mesh,
            layer: layer,
            label: label,
            glow: glow
        };
        this.entityMeshes.push(mesh);
        this.entityGroup.add(mesh);
        
        return mesh;
    }

    createAllEntities(ecosystemData) {
        // Create entities for each layer
        ecosystemData.layers.forEach(layer => {
            if (layer.entities) {
                layer.entities.forEach(entity => {
                    this.createEntity(entity, layer, ecosystemData.connections);
                });
            }
        });
    }

    getEntityById(id) {
        return this.entities[id];
    }

    getEntityMesh(id) {
        const entity = this.entities[id];
        return entity ? entity.mesh : null;
    }

    getAllMeshes() {
        return this.entityMeshes;
    }

    highlightEntity(id) {
        const entity = this.entities[id];
        if (entity && entity.mesh) {
            // Increase glow
            entity.mesh.material.emissiveIntensity = 0.15;
            if (entity.glow) {
                entity.glow.material.opacity = 0.2;
            }
            // Scale up slightly with animation
            const targetScale = 1.15;
            this.animateScale(entity.mesh, targetScale, 200);
        }
    }

    unhighlightEntity(id) {
        const entity = this.entities[id];
        if (entity && entity.mesh) {
            // Reset glow
            entity.mesh.material.emissiveIntensity = 0.05;
            if (entity.glow) {
                entity.glow.material.opacity = 0.1;
            }
            // Reset scale
            this.animateScale(entity.mesh, 1.0, 200);
        }
    }

    selectEntity(id) {
        const entity = this.entities[id];
        if (entity && entity.mesh) {
            // Stronger highlight for selection
            entity.mesh.material.emissiveIntensity = 0.25;
            entity.mesh.material.emissive = new THREE.Color(0x916AFF);
            this.animateScale(entity.mesh, 1.2, 300);
        }
    }

    // Simple animation helper
    animateScale(object, targetScale, duration) {
        const startScale = object.scale.x;
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = this.easeOutCubic(progress);
            
            const scale = startScale + (targetScale - startScale) * eased;
            object.scale.setScalar(scale);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        animate();
    }

    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    updateEntity(id, newData) {
        const entity = this.entities[id];
        if (entity) {
            // Update data
            Object.assign(entity.data, newData);
            Object.assign(entity.mesh.userData, newData);
            
            // Update visual properties if needed
            if (newData.sector) {
                const color = this.sectorColors[newData.sector] || 0x888888;
                entity.mesh.material.color.setHex(color);
                entity.mesh.material.emissive.setHex(color);
            }
            
            // Update label if name changed
            if (newData.name && entity.label) {
                // Recreate label with new text
                entity.mesh.remove(entity.label);
                const index = this.labels.indexOf(entity.label);
                if (index > -1) this.labels.splice(index, 1);
                
                const newLabel = this.createLabel(newData.name, entity.mesh.material.color.getHex());
                newLabel.position.copy(entity.label.position);
                entity.mesh.add(newLabel);
                entity.label = newLabel;
                this.labels.push(newLabel);
            }
        }
    }

    removeEntity(id) {
        const entity = this.entities[id];
        if (entity) {
            this.entityGroup.remove(entity.mesh);
            const index = this.entityMeshes.indexOf(entity.mesh);
            if (index > -1) {
                this.entityMeshes.splice(index, 1);
            }
            const labelIndex = this.labels.indexOf(entity.label);
            if (labelIndex > -1) {
                this.labels.splice(labelIndex, 1);
            }
            delete this.entities[id];
        }
    }

    toggleSectorVisibility(sector, visible) {
        Object.values(this.entities).forEach(entity => {
            if (entity.data.sector === sector) {
                entity.mesh.visible = visible;
            }
        });
    }

    toggleLabels(visible) {
        this.labels.forEach(label => {
            label.visible = visible;
        });
    }

    animateEntities(time) {
        // Add subtle floating animation
        this.entityMeshes.forEach((mesh, index) => {
            const offset = index * 0.5;
            const baseY = mesh.userData.baseY || mesh.position.y;
            if (!mesh.userData.baseY) {
                mesh.userData.baseY = mesh.position.y;
            }
            mesh.position.y = baseY + Math.sin(time * 0.001 + offset) * 0.1;
            
            // Slow rotation
            mesh.rotation.y = time * 0.0002;
        });
        
        // Update labels to face camera
        if (this.camera) {
            this.labels.forEach(label => {
                label.lookAt(this.camera.position);
            });
        }
    }

    setCamera(camera) {
        this.camera = camera;
    }

    dispose() {
        this.entityMeshes.forEach(mesh => {
            mesh.geometry.dispose();
            mesh.material.dispose();
        });
        this.labels.forEach(label => {
            label.material.map.dispose();
            label.material.dispose();
        });
        this.scene.remove(this.entityGroup);
        this.entities = {};
        this.entityMeshes = [];
        this.labels = [];
    }
    
    // Get entity mesh by ID
    getEntityMesh(entityId) {
        const entity = this.entities[entityId];
        return entity ? entity.mesh : null;
    }
    
    // Create a single entity dynamically
    createEntity(entityData, layer, connections = []) {
        const pos = this.positionInRing(entityData.angle, entityData.radius, layer.radius);
        
        const connectionCount = connections.filter(c =>
            c.from === entityData.id || c.to === entityData.id
        ).length;
        const height = Math.min(2 + connectionCount * 1.5, 15);
        
        const isServiceEntity = layer.height < 0;
        const baseDiameter = isServiceEntity ? 1.5 :
                            layer.index === 0 ? 3.5 :
                            layer.index === 1 ? 3.0 :
                            layer.index === 2 ? 2.5 :
                            layer.index === 3 ? 2.0 :
                            2.0;
        
        const geometry = new THREE.CylinderGeometry(
            baseDiameter * 0.9,
            baseDiameter,
            height,
            8
        );
        
        let material;
        if (entityData.isProject) {
            material = this.createStripedMaterial(this.sectorColors[entityData.sector]);
        } else if (entityData.isPotential) {
            material = this.createPotentialClientMaterial(this.sectorColors[entityData.sector]);
        } else {
            material = new THREE.MeshPhongMaterial({
                color: this.sectorColors[entityData.sector],
                emissive: this.sectorColors[entityData.sector],
                emissiveIntensity: 0.05
            });
        }
        
        const mesh = new THREE.Mesh(geometry, material);
        const yPosition = layer.height + height/2;
        mesh.position.set(pos.x, yPosition, pos.z);
        
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { ...entityData, connections: connectionCount, isLowerBand: isServiceEntity };
        
        // Add glow
        const glowGeometry = new THREE.CylinderGeometry(
            baseDiameter * 1.1,
            baseDiameter * 1.2,
            height * 0.9,
            8
        );
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: this.sectorColors[entityData.sector],
            transparent: true,
            opacity: 0.1
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        mesh.add(glow);
        
        // Add label
        const label = this.createLabel(entityData.name, this.sectorColors[entityData.sector]);
        const labelY = height/2 + 2;
        label.position.y = labelY;
        mesh.add(label);
        this.labels.push(label);
        
        this.entities[entityData.id] = {
            mesh: mesh,
            data: entityData,
            layer: layer,
            label: label
        };
        this.entityMeshes.push(mesh);
        this.entityGroup.add(mesh);
        
        return mesh;
    }
    
    // Remove a single entity
    removeEntity(entityId) {
        const entity = this.entities[entityId];
        if (!entity) return;
        
        // Remove mesh from scene
        this.entityGroup.remove(entity.mesh);
        
        // Remove from arrays
        const meshIndex = this.entityMeshes.indexOf(entity.mesh);
        if (meshIndex > -1) {
            this.entityMeshes.splice(meshIndex, 1);
        }
        
        const labelIndex = this.labels.indexOf(entity.label);
        if (labelIndex > -1) {
            this.labels.splice(labelIndex, 1);
        }
        
        // Clean up mesh
        if (entity.mesh.geometry) entity.mesh.geometry.dispose();
        if (entity.mesh.material) {
            if (Array.isArray(entity.mesh.material)) {
                entity.mesh.material.forEach(mat => mat.dispose());
            } else {
                entity.mesh.material.dispose();
            }
        }
        
        delete this.entities[entityId];
    }
}
