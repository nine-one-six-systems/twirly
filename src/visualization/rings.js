import * as THREE from 'three';

export class RingManager {
    constructor(scene) {
        this.scene = scene;
        this.rings = [];
        this.layerRings = [];
        this.ringGroup = new THREE.Group();
        this.scene.add(this.ringGroup);
        
        // Visibility states
        this.upperBandVisible = true;
        this.lowerBandVisible = true;
    }

    createRing(layer, index) {
        const { radius, height, color, name } = layer;
        
        // Create ring geometry
        const innerRadius = radius.inner;
        const outerRadius = radius.outer;
        
        const ringShape = new THREE.Shape();
        const hole = new THREE.Path();
        
        // Outer circle
        ringShape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);
        
        // Inner circle (if not center)
        if (innerRadius > 0) {
            hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
            ringShape.holes.push(hole);
        }
        
        // Extrude settings for 3D ring
        const extrudeSettings = {
            depth: 1.5, // Thickness
            bevelEnabled: true,
            bevelSegments: 3,
            steps: 1,
            bevelSize: 0.3,
            bevelThickness: 0.2
        };
        
        const geometry = new THREE.ExtrudeGeometry(ringShape, extrudeSettings);
        
        // Create material with transparency and glow
        const material = new THREE.MeshPhongMaterial({
            color: color,
            transparent: true,
            opacity: 0.25,
            emissive: color,
            emissiveIntensity: 0.08,
            side: THREE.DoubleSide
        });
        
        const ring = new THREE.Mesh(geometry, material);
        ring.rotation.x = -Math.PI / 2; // Lay flat
        ring.position.y = height; // Position at layer height
        ring.receiveShadow = true;
        ring.castShadow = true;
        
        // Store layer data
        ring.userData = { 
            layerIndex: index, 
            layerName: name, 
            isLowerBand: height < 0,
            originalOpacity: material.opacity
        };
        
        this.rings.push(ring);
        this.layerRings.push(ring);
        this.ringGroup.add(ring);
        
        // Add subtle animation
        ring.userData.baseY = height;
        
        return ring;
    }

    createAllRings(ecosystemData) {
        ecosystemData.layers.forEach((layer, index) => {
            this.createRing(layer, index);
        });
    }

    highlightLayer(layerIndex, duration = 2000) {
        const ring = this.rings[layerIndex];
        if (!ring) return;
        
        const originalOpacity = ring.userData.originalOpacity;
        const originalEmissive = ring.material.emissiveIntensity;
        
        // Highlight
        ring.material.opacity = 0.6;
        ring.material.emissiveIntensity = 0.2;
        
        // Reset after duration
        setTimeout(() => {
            ring.material.opacity = originalOpacity;
            ring.material.emissiveIntensity = originalEmissive;
        }, duration);
    }

    updateBandVisibility(upperVisible, lowerVisible) {
        this.upperBandVisible = upperVisible;
        this.lowerBandVisible = lowerVisible;
        
        this.rings.forEach(ring => {
            const isLowerBand = ring.userData.isLowerBand;
            
            if (isLowerBand) {
                ring.visible = lowerVisible;
            } else {
                ring.visible = upperVisible;
            }
        });
    }

    toggleUpperBands(visible) {
        this.upperBandVisible = visible;
        this.updateBandVisibility(visible, this.lowerBandVisible);
    }

    toggleLowerBands(visible) {
        this.lowerBandVisible = visible;
        this.updateBandVisibility(this.upperBandVisible, visible);
    }

    animateRings(time) {
        this.rings.forEach((ring, index) => {
            // Subtle floating animation
            const offset = index * 0.3;
            const baseY = ring.userData.baseY;
            ring.position.y = baseY + Math.sin(time * 0.0008 + offset) * 0.05;
            
            // Very slow rotation
            ring.rotation.z = Math.sin(time * 0.0003 + offset) * 0.01;
            
            // Pulse emissive
            const pulse = Math.sin(time * 0.001 + offset) * 0.02 + 0.08;
            ring.material.emissiveIntensity = pulse;
        });
    }

    getRingForLayer(layerIndex) {
        return this.rings[layerIndex];
    }

    setRingOpacity(layerIndex, opacity) {
        const ring = this.rings[layerIndex];
        if (ring) {
            ring.material.opacity = opacity;
        }
    }

    dispose() {
        this.rings.forEach(ring => {
            ring.geometry.dispose();
            ring.material.dispose();
        });
        this.scene.remove(this.ringGroup);
        this.rings = [];
        this.layerRings = [];
    }
    
    // Update ring visibility based on band controls
    updateRingVisibility(bandVisibility, upperBandVisibility, lowerBandVisibility, crossBandConnectionsEnabled) {
        this.layerRings.forEach(ringElement => {
            const isLowerBand = ringElement.userData.isLowerBand;
            let shouldBeVisible = false;
            
            if (isLowerBand) {
                // Lower band: check overall band visibility, ring visibility, AND cross-band connections
                shouldBeVisible = bandVisibility.lower && 
                                 lowerBandVisibility.bands && 
                                 crossBandConnectionsEnabled;
            } else {
                // Upper band: check both overall band visibility and ring visibility
                shouldBeVisible = bandVisibility.upper && upperBandVisibility.bands;
            }
            
            ringElement.visible = shouldBeVisible;
        });
    }
}
