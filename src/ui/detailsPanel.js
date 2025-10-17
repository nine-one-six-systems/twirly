export class DetailsPanel {
    constructor(app) {
        this.app = app;
        this.currentEntity = null;
        this.panel = null;
        
        this.init();
    }

    init() {
        this.panel = document.getElementById('details-panel');
        if (!this.panel) {
            console.warn('Details panel element not found');
            return;
        }
    }

    showDetails(entityData) {
        this.currentEntity = entityData;
        
        // Update panel content
        this.updatePanelContent(entityData);
        
        // Show the panel
        this.panel.classList.add('active');
    }

    updatePanelContent(entity) {
        // Update basic information
        document.getElementById('detail-name').textContent = entity.name || '';
        document.getElementById('detail-description').textContent = entity.description || '';
        
        // Determine and display type
        let entityType = 'Entity';
        let typeClass = 'type-entity';
        if (entity.isProject) {
            entityType = 'Project';
            typeClass = 'type-project';
        } else if (entity.isPotential) {
            entityType = 'Potential Client';
            typeClass = 'type-potential';
        }
        
        const typeElement = document.getElementById('detail-type');
        if (typeElement) {
            typeElement.textContent = entityType;
            typeElement.className = 'detail-value ' + typeClass;
        }
        
        // Display service
        const serviceNames = {
            'core': 'Core Infrastructure',
            'partner': 'Strategic Partners',
            'healthcare': 'Healthcare',
            'fintech': 'FinTech',
            'home-services': 'Home Services',
            'missions': 'Non-Profit',
            'agriculture': 'Agriculture',
            'client': 'Clients'
        };
        
        const serviceElement = document.getElementById('detail-service');
        if (serviceElement) {
            serviceElement.textContent = serviceNames[entity.sector] || entity.sector;
        }
        
        // Find and display layer
        const layerElement = document.getElementById('detail-layer');
        if (layerElement) {
            const layerIndex = this.findEntityLayer(entity.id);
            if (layerIndex !== -1) {
                const layer = this.app.ecosystemData.layers[layerIndex];
                layerElement.textContent = layer.name;
            } else {
                layerElement.textContent = 'Unknown';
            }
        }
        
        // Display position
        const positionElement = document.getElementById('detail-position');
        if (positionElement) {
            positionElement.textContent = 
                `Angle: ${entity.angle}°, Radius: ${(entity.radius * 100).toFixed(0)}%`;
        }
        
        // Display connection count
        const connections = this.getEntityConnections(entity.id);
        const connectionCountElement = document.getElementById('detail-connections');
        if (connectionCountElement) {
            connectionCountElement.textContent = connections.length;
        }
        
        // List connected entities
        this.updateConnectionsList(entity.id, connections);
    }

    findEntityLayer(entityId) {
        for (let i = 0; i < this.app.ecosystemData.layers.length; i++) {
            const layer = this.app.ecosystemData.layers[i];
            if (layer.entities && layer.entities.some(e => e.id === entityId)) {
                return i;
            }
        }
        return -1;
    }

    getEntityConnections(entityId) {
        return this.app.ecosystemData.connections.filter(c =>
            c.from === entityId || c.to === entityId
        );
    }

    updateConnectionsList(entityId, connections) {
        const connectionsList = document.getElementById('detail-connections-list');
        if (!connectionsList) return;
        
        connectionsList.innerHTML = '';
        
        connections.forEach(conn => {
            const otherId = conn.from === entityId ? conn.to : conn.from;
            const otherEntity = this.findEntityById(otherId);
            
            if (otherEntity) {
                const connectionItem = document.createElement('div');
                connectionItem.className = `connection-item type-${conn.type}`;
                connectionItem.innerHTML = `
                    <span class="connection-name">${otherEntity.name}</span>
                    <span class="connection-type">${conn.type}</span>
                `;
                
                // Add click handler to focus on connected entity
                connectionItem.onclick = () => {
                    const entityMesh = this.app.entityManager.getEntityMesh(otherId);
                    if (entityMesh) {
                        this.app.cameraManager.focusOnObject(entityMesh);
                        // Also show details for that entity
                        this.showDetails(otherEntity);
                    }
                };
                
                connectionsList.appendChild(connectionItem);
            }
        });
        
        if (connections.length === 0) {
            connectionsList.innerHTML = '<div class="no-connections">No connections</div>';
        }
    }

    findEntityById(entityId) {
        for (let layer of this.app.ecosystemData.layers) {
            if (layer.entities) {
                const entity = layer.entities.find(e => e.id === entityId);
                if (entity) return entity;
            }
        }
        return null;
    }

    hideDetails() {
        if (this.panel) {
            this.panel.classList.remove('active');
        }
        this.currentEntity = null;
    }

    // Action handlers
    editEntity() {
        if (this.currentEntity && this.app.entityManagementUI) {
            this.hideDetails();
            setTimeout(() => {
                this.app.entityManagementUI.openEditInterface(this.currentEntity);
            }, 300);
        }
    }

    deleteEntity() {
        if (this.currentEntity && this.app.entityManagementUI) {
            this.app.entityManagementUI.deleteEntity(this.currentEntity.id);
            this.hideDetails();
        }
    }

    focusCamera() {
        if (this.currentEntity) {
            const entityMesh = this.app.entityManager.getEntityMesh(this.currentEntity.id);
            if (entityMesh) {
                this.app.cameraManager.focusOnObject(entityMesh);
            }
        }
    }
}
