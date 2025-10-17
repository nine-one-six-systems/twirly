import * as THREE from 'three';

export class ConnectionManager {
    constructor(scene, entityManager) {
        this.scene = scene;
        this.entityManager = entityManager;
        this.connections = [];
        this.connectionLines = [];
        this.connectionGroup = new THREE.Group();
        this.scene.add(this.connectionGroup);
        
        // Connection type colors and styles (from original)
        this.connectionTypes = {
            financial: { color: 0xFFD700, opacity: 0.6, width: 2.5 },
            data: { color: 0x00E5FF, opacity: 0.5, width: 2 },
            services: { color: 0xB388FF, opacity: 0.4, width: 1.5 },
            community: { color: 0x69F0AE, opacity: 0.4, width: 1 }
        };
        
        // Visibility states
        this.connectionsEnabled = true;
        this.crossBandConnectionsEnabled = false;
    }

    createConnection(connectionData) {
        const { from, to, type, strength = 0.8 } = connectionData;
        
        // Get entity meshes
        const fromEntity = this.entityManager.getEntityMesh(from);
        const toEntity = this.entityManager.getEntityMesh(to);
        
        if (!fromEntity || !toEntity) {
            console.warn(`Cannot create connection: entity not found (${from} -> ${to})`);
            return null;
        }
        
        // Get connection style
        const style = this.connectionTypes[type] || {
            color: 0x666666,
            opacity: 0.3,
            width: 1
        };
        
        // Create elegant curve
        const fromPos = fromEntity.position;
        const toPos = toEntity.position;
        
        // Calculate midpoint with height offset for curve
        const midPoint = new THREE.Vector3(
            (fromPos.x + toPos.x) / 2,
            Math.max(fromPos.y, toPos.y) + 8, // Curve height above entities
            (fromPos.z + toPos.z) / 2
        );
        
        // Create quadratic bezier curve
        const curve = new THREE.QuadraticBezierCurve3(
            fromPos.clone(),
            midPoint,
            toPos.clone()
        );
        
        // Get points along the curve
        const points = curve.getPoints(32);
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        
        // Create material with proper styling
        const material = new THREE.LineBasicMaterial({
            color: style.color,
            transparent: true,
            opacity: strength * style.opacity,
            linewidth: style.width
        });
        
        // Create line mesh
        const line = new THREE.Line(geometry, material);
        
        // Store connection data
        line.userData = {
            from,
            to,
            type,
            strength,
            connectionData,
            isLowerBand: fromEntity.userData.isLowerBand,
            isUpperBand: toEntity.userData.isLowerBand,
            isCrossBand: fromEntity.userData.isLowerBand !== toEntity.userData.isLowerBand
        };
        
        // Add to tracking
        this.connections.push({
            data: connectionData,
            line: line,
            fromEntity,
            toEntity,
            curve: curve
        });
        this.connectionLines.push(line);
        this.connectionGroup.add(line);
        
        return line;
    }

    createAllConnections(connectionData) {
        connectionData.forEach(connection => {
            this.createConnection(connection);
        });
        
        // Update visibility based on settings
        this.updateConnectionVisibility();
    }

    updateConnection(index) {
        const connection = this.connections[index];
        if (!connection) return;
        
        const { line, fromEntity, toEntity, data } = connection;
        
        // Recreate curve with updated positions
        const fromPos = fromEntity.position;
        const toPos = toEntity.position;
        
        const midPoint = new THREE.Vector3(
            (fromPos.x + toPos.x) / 2,
            Math.max(fromPos.y, toPos.y) + 8,
            (fromPos.z + toPos.z) / 2
        );
        
        const curve = new THREE.QuadraticBezierCurve3(
            fromPos.clone(),
            midPoint,
            toPos.clone()
        );
        
        // Update geometry
        const points = curve.getPoints(32);
        line.geometry.setFromPoints(points);
        line.geometry.attributes.position.needsUpdate = true;
        
        // Update stored curve
        connection.curve = curve;
    }

    updateAllConnections() {
        this.connections.forEach((_, index) => {
            this.updateConnection(index);
        });
    }

    highlightConnectionsForEntity(entityId) {
        this.connectionLines.forEach(line => {
            const { from, to, type, strength } = line.userData;
            const style = this.connectionTypes[type] || { opacity: 0.3 };
            
            if (from === entityId || to === entityId) {
                // Highlight connections for this entity
                line.material.opacity = Math.min(1, strength * style.opacity * 2);
                line.material.needsUpdate = true;
            } else {
                // Dim other connections
                line.material.opacity = strength * style.opacity * 0.3;
                line.material.needsUpdate = true;
            }
        });
    }

    resetConnectionHighlights() {
        this.connectionLines.forEach(line => {
            const { type, strength } = line.userData;
            const style = this.connectionTypes[type] || { opacity: 0.3 };
            line.material.opacity = strength * style.opacity;
            line.material.needsUpdate = true;
        });
    }

    updateConnectionVisibility() {
        this.connectionLines.forEach(line => {
            const { isCrossBand } = line.userData;
            
            if (isCrossBand) {
                // Cross-band connections only visible when enabled
                line.visible = this.connectionsEnabled && this.crossBandConnectionsEnabled;
            } else {
                // Within-band connections follow general setting
                line.visible = this.connectionsEnabled;
            }
        });
    }

    toggleConnections(enabled) {
        this.connectionsEnabled = enabled;
        this.updateConnectionVisibility();
    }

    toggleCrossBandConnections(enabled) {
        this.crossBandConnectionsEnabled = enabled;
        this.updateConnectionVisibility();
    }

    toggleConnectionType(type, visible) {
        this.connectionLines.forEach(line => {
            if (line.userData.type === type) {
                line.visible = visible && this.connectionsEnabled;
            }
        });
    }

    animateConnections(time) {
        // Pulse effect for connections
        this.connectionLines.forEach((line, index) => {
            const { type, strength } = line.userData;
            const style = this.connectionTypes[type] || { opacity: 0.3 };
            
            // Create pulsing effect
            const offset = index * 0.2;
            const pulse = Math.sin(time * 0.002 + offset) * 0.2 + 0.8;
            
            // Don't override if connections are being highlighted
            if (!line.userData.highlighted) {
                line.material.opacity = strength * style.opacity * pulse;
                line.material.needsUpdate = true;
            }
        });
        
        // Optional: animate along the curve (data flow effect)
        // This could be enhanced with particle effects
    }

    getConnectionsBetween(entityId1, entityId2) {
        return this.connections.filter(conn => {
            const { from, to } = conn.data;
            return (from === entityId1 && to === entityId2) ||
                   (from === entityId2 && to === entityId1);
        });
    }

    getConnectionsForEntity(entityId) {
        return this.connections.filter(conn => {
            const { from, to } = conn.data;
            return from === entityId || to === entityId;
        });
    }

    removeConnection(index) {
        const connection = this.connections[index];
        if (connection) {
            this.connectionGroup.remove(connection.line);
            connection.line.geometry.dispose();
            connection.line.material.dispose();
            
            const lineIndex = this.connectionLines.indexOf(connection.line);
            if (lineIndex > -1) {
                this.connectionLines.splice(lineIndex, 1);
            }
            
            this.connections.splice(index, 1);
        }
    }

    removeConnectionsForEntity(entityId) {
        // Remove all connections involving this entity
        for (let i = this.connections.length - 1; i >= 0; i--) {
            const { from, to } = this.connections[i].data;
            if (from === entityId || to === entityId) {
                this.removeConnection(i);
            }
        }
    }

    // Create click ripple effect at connection point
    createConnectionPulse(entityId) {
        const connections = this.getConnectionsForEntity(entityId);
        
        connections.forEach(conn => {
            const { curve } = conn;
            if (!curve) return;
            
            // Create a sphere that travels along the connection
            const geometry = new THREE.SphereGeometry(0.5, 8, 8);
            const material = new THREE.MeshBasicMaterial({
                color: conn.line.material.color,
                transparent: true,
                opacity: 0.8
            });
            
            const pulse = new THREE.Mesh(geometry, material);
            this.scene.add(pulse);
            
            // Animate along curve
            const startTime = Date.now();
            const duration = 1000;
            
            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = (elapsed % duration) / duration;
                
                if (elapsed < duration * 2) { // Run twice
                    const point = curve.getPoint(progress);
                    pulse.position.copy(point);
                    pulse.scale.setScalar(1 - progress * 0.5);
                    pulse.material.opacity = 0.8 * (1 - progress);
                    requestAnimationFrame(animate);
                } else {
                    this.scene.remove(pulse);
                    pulse.geometry.dispose();
                    pulse.material.dispose();
                }
            };
            animate();
        });
    }

    dispose() {
        this.connectionLines.forEach(line => {
            line.geometry.dispose();
            line.material.dispose();
        });
        this.scene.remove(this.connectionGroup);
        this.connections = [];
        this.connectionLines = [];
    }
    
    // Highlight connections for a specific entity (used by search)
    highlightConnectionsForEntity(entityId) {
        this.connectionLines.forEach(line => {
            if (line.userData.from === entityId || line.userData.to === entityId) {
                line.material.opacity = 1;
                line.material.linewidth = 3;
            } else {
                line.material.opacity = 0.1;
            }
        });
    }
    
    // Reset connection highlights
    resetConnectionHighlights() {
        this.connectionLines.forEach(line => {
            const style = this.connectionTypes[line.userData.type] || {
                opacity: 0.3,
                width: 1
            };
            line.material.opacity = style.opacity;
            line.material.linewidth = style.width;
        });
    }
    
    // Remove connections for a specific entity
    removeConnectionsForEntity(entityId) {
        // Filter out connections for this entity
        const connectionsToRemove = this.connectionLines.filter(line => 
            line.userData.from === entityId || line.userData.to === entityId
        );
        
        connectionsToRemove.forEach(line => {
            // Remove from scene
            this.connectionGroup.remove(line);
            
            // Remove from array
            const index = this.connectionLines.indexOf(line);
            if (index > -1) {
                this.connectionLines.splice(index, 1);
            }
            
            // Clean up
            line.geometry.dispose();
            line.material.dispose();
        });
        
        // Update connections data
        this.connections = this.connections.filter(conn =>
            conn.from !== entityId && conn.to !== entityId
        );
    }
    
    // Update all connections (used after entity edits)
    updateAllConnections() {
        // Clear all existing connections
        this.connectionLines.forEach(line => {
            this.connectionGroup.remove(line);
            line.geometry.dispose();
            line.material.dispose();
        });
        this.connectionLines = [];
        
        // Recreate all connections
        this.connections.forEach(conn => {
            this.createConnection(conn);
        });
    }
    
    // Update connection visibility based on cross-band settings
    updateConnectionVisibility() {
        this.connectionLines.forEach(line => {
            const fromEntity = this.entityManager.getEntityMesh(line.userData.from);
            const toEntity = this.entityManager.getEntityMesh(line.userData.to);
            
            if (fromEntity && toEntity) {
                const fromLowerBand = fromEntity.userData.isLowerBand;
                const toLowerBand = toEntity.userData.isLowerBand;
                const isCrossBand = fromLowerBand !== toLowerBand;
                
                // Hide cross-band connections if not enabled
                if (isCrossBand && !this.crossBandConnectionsEnabled) {
                    line.visible = false;
                } else {
                    line.visible = this.connectionsEnabled;
                }
            }
        });
    }
    
    // Update connection visibility with full filtering support
    updateConnectionVisibilityWithFilters(connectionFilters) {
        if (!connectionFilters) {
            this.updateConnectionVisibility();
            return;
        }
        
        let crossBandCount = 0;
        let withinBandCount = 0;
        
        this.connectionLines.forEach(line => {
            const conn = line.userData;
            const fromEntity = this.entityManager.getEntityMesh(conn.from);
            const toEntity = this.entityManager.getEntityMesh(conn.to);
            
            if (fromEntity && toEntity) {
                // Check if this is a cross-band connection
                const isCrossBandConnection = fromEntity.userData.isLowerBand !== toEntity.userData.isLowerBand;
                
                // Update visual style for cross-band connections
                if (isCrossBandConnection) {
                    line.material.color.setHex(0xFF6B6B);  // Red-ish for cross-band
                    line.material.linewidth = 2;
                    line.userData.isCrossBand = true;
                } else {
                    // Keep original color based on connection type
                    const typeColors = {
                        data: 0x4FC3F7,
                        services: 0x916AFF,
                        financial: 0x4CAF50,
                        community: 0xFFB74D
                    };
                    line.material.color.setHex(typeColors[conn.type] || 0x916AFF);
                    line.material.linewidth = 1;
                    line.userData.isCrossBand = false;
                }
                
                // Check connection strength
                const connectionStrength = conn.strength || 5; // Default strength if not specified
                const strengthInRange = connectionStrength >= connectionFilters.minConnectionStrength && 
                                      connectionStrength <= connectionFilters.maxConnectionStrength;
                
                // Check connection type visibility
                const typeEnabled = connectionFilters.connectionTypeVisibility[conn.type] !== false;
                
                // Determine visibility based on all filters
                let shouldBeVisible = this.connectionsEnabled && 
                                    typeEnabled && 
                                    strengthInRange;
                
                if (isCrossBandConnection) {
                    shouldBeVisible = shouldBeVisible && connectionFilters.crossBandConnectionsEnabled;
                    if (shouldBeVisible) crossBandCount++;
                } else {
                    shouldBeVisible = shouldBeVisible && connectionFilters.withinBandConnectionsEnabled;
                    if (shouldBeVisible) withinBandCount++;
                }
                
                line.visible = shouldBeVisible;
            }
        });
        
        // Update connection count display if it exists
        this.updateConnectionCounts(crossBandCount, withinBandCount);
    }
    
    updateConnectionCounts(crossBandCount, withinBandCount) {
        // Update any connection count displays in the UI
        const crossBandDisplay = document.getElementById('cross-band-count');
        const withinBandDisplay = document.getElementById('within-band-count');
        
        if (crossBandDisplay) crossBandDisplay.textContent = crossBandCount;
        if (withinBandDisplay) withinBandDisplay.textContent = withinBandCount;
    }
    
    // Set cross-band connections enabled state
    setCrossBandConnectionsEnabled(enabled) {
        this.crossBandConnectionsEnabled = enabled;
        this.updateConnectionVisibility();
    }
}
