export class EntityManagementUI {
    constructor(app) {
        this.app = app;
        this.currentEditingEntity = null;
        this.managementPanelVisible = false;
        
        this.setupEventListeners();
        this.populateEntityList();
    }

    setupEventListeners() {
        // Add entity form
        const addForm = document.getElementById('add-entity-form');
        if (addForm) {
            addForm.addEventListener('submit', (e) => this.handleAddEntity(e));
        }

        // Edit entity form
        const editForm = document.getElementById('edit-entity-form');
        if (editForm) {
            editForm.addEventListener('submit', (e) => this.handleEditEntity(e));
        }

        // Add connection form
        const connectionForm = document.getElementById('add-connection-form');
        if (connectionForm) {
            connectionForm.addEventListener('submit', (e) => this.handleAddConnection(e));
        }
    }

    handleAddEntity(event) {
        event.preventDefault();
        
        const formData = {
            name: document.getElementById('entity-name').value,
            description: document.getElementById('entity-description').value,
            service: document.getElementById('entity-service').value,
            layer: document.getElementById('entity-layer').value,
            angle: document.getElementById('entity-angle').value,
            radius: document.getElementById('entity-radius').value,
            isProject: document.getElementById('entity-is-project').checked,
            isPotential: document.getElementById('entity-is-potential').checked
        };

        // Validate
        if (!formData.name || !formData.description || !formData.service || !formData.layer) {
            alert('Please fill in all required fields');
            return;
        }

        // Check for duplicate names
        const existingEntity = Object.values(this.app.entityManager.entities).find(e => 
            e.data.name.toLowerCase() === formData.name.toLowerCase()
        );
        if (existingEntity) {
            alert('An entity with this name already exists');
            return;
        }

        this.addEntity(formData);
        
        // Reset form
        event.target.reset();
    }

    addEntity(formData) {
        const entityId = formData.name.toLowerCase().replace(/\s+/g, '-');
        
        // Create new entity object
        const newEntity = {
            id: entityId,
            name: formData.name,
            description: formData.description,
            sector: formData.service,
            angle: parseFloat(formData.angle),
            radius: parseFloat(formData.radius),
            isProject: formData.isProject || false,
            isPotential: formData.isPotential || false
        };

        // Add to ecosystem data
        const layerIndex = parseInt(formData.layer);
        const layer = this.app.ecosystemData.layers[layerIndex];
        
        if (!layer.entities) {
            layer.entities = [];
        }
        layer.entities.push(newEntity);

        // Create 3D entity using EntityManager
        this.app.entityManager.createEntity(newEntity, layer, this.app.ecosystemData.connections);

        // Save to localStorage
        this.app.saveData();

        // Update stats
        this.app.updateStats();

        // Refresh entity list
        this.populateEntityList();
        this.populateConnectionDropdowns();

        // Show success message
        this.showNotification('Entity added successfully');
    }

    handleEditEntity(event) {
        event.preventDefault();
        
        if (!this.currentEditingEntity) return;

        const formData = {
            name: document.getElementById('edit-entity-name').value,
            description: document.getElementById('edit-entity-description').value,
            service: document.getElementById('edit-entity-service').value,
            layer: document.getElementById('edit-entity-layer').value,
            angle: document.getElementById('edit-entity-angle').value,
            radius: document.getElementById('edit-entity-radius').value,
            isProject: document.getElementById('edit-entity-is-project').checked,
            isPotential: document.getElementById('edit-entity-is-potential').checked
        };

        // Validate
        if (!formData.name || !formData.description || !formData.service || !formData.layer) {
            alert('Please fill in all required fields');
            return;
        }

        // Check for duplicate names (excluding current entity)
        const existingEntity = Object.values(this.app.entityManager.entities).find(e => 
            e.data.name.toLowerCase() === formData.name.toLowerCase() && 
            e.data.id !== this.currentEditingEntity.id
        );
        if (existingEntity) {
            alert('An entity with this name already exists');
            return;
        }

        this.updateEntity(this.currentEditingEntity.id, formData);
        this.closeEditInterface();
    }

    updateEntity(entityId, formData) {
        const entityData = this.app.entityManager.entities[entityId];
        if (!entityData) return;

        const oldEntity = entityData.data;
        
        // Update entity data
        oldEntity.name = formData.name;
        oldEntity.description = formData.description;
        oldEntity.sector = formData.service;
        oldEntity.angle = parseFloat(formData.angle);
        oldEntity.radius = parseFloat(formData.radius);
        oldEntity.isProject = formData.isProject || false;
        oldEntity.isPotential = formData.isPotential || false;

        // Check if layer changed
        const newLayerIndex = parseInt(formData.layer);
        const currentLayerIndex = this.app.ecosystemData.layers.findIndex(layer => 
            layer.entities && layer.entities.some(e => e.id === entityId)
        );

        if (newLayerIndex !== currentLayerIndex && currentLayerIndex !== -1) {
            // Move entity to new layer
            const currentLayer = this.app.ecosystemData.layers[currentLayerIndex];
            const entityIndex = currentLayer.entities.findIndex(e => e.id === entityId);
            const entity = currentLayer.entities.splice(entityIndex, 1)[0];
            
            const newLayer = this.app.ecosystemData.layers[newLayerIndex];
            if (!newLayer.entities) newLayer.entities = [];
            newLayer.entities.push(entity);
        }

        // Remove old entity mesh
        this.app.entityManager.removeEntity(entityId);

        // Recreate entity with new properties
        const newLayer = this.app.ecosystemData.layers[newLayerIndex];
        this.app.entityManager.createEntity(oldEntity, newLayer, this.app.ecosystemData.connections);

        // Update connections if they exist
        this.app.connectionManager.updateAllConnections();

        // Save to localStorage
        this.app.saveData();

        // Update stats
        this.app.updateStats();

        // Refresh entity list
        this.populateEntityList();

        this.showNotification('Entity updated successfully');
    }

    deleteEntity(entityId) {
        const entity = this.app.entityManager.entities[entityId];
        if (!entity) return;

        if (!confirm(`Are you sure you want to delete "${entity.data.name}"?`)) {
            return;
        }

        // Remove from ecosystem data
        for (let layer of this.app.ecosystemData.layers) {
            if (layer.entities) {
                const index = layer.entities.findIndex(e => e.id === entityId);
                if (index > -1) {
                    layer.entities.splice(index, 1);
                    break;
                }
            }
        }

        // Remove connections
        this.app.ecosystemData.connections = this.app.ecosystemData.connections.filter(conn => 
            conn.from !== entityId && conn.to !== entityId
        );

        // Remove from visualization
        this.app.connectionManager.removeConnectionsForEntity(entityId);
        this.app.entityManager.removeEntity(entityId);

        // Save to localStorage
        this.app.saveData();

        // Update stats
        this.app.updateStats();

        // Refresh entity list
        this.populateEntityList();
        this.populateConnectionDropdowns();

        this.showNotification('Entity deleted successfully');
    }

    openEditInterface(entity) {
        this.currentEditingEntity = entity;
        
        // Populate form with entity data
        document.getElementById('edit-entity-name').value = entity.name;
        document.getElementById('edit-entity-description').value = entity.description;
        document.getElementById('edit-entity-service').value = entity.sector;
        document.getElementById('edit-entity-angle').value = entity.angle;
        document.getElementById('edit-entity-radius').value = entity.radius;
        document.getElementById('edit-entity-is-project').checked = entity.isProject || false;
        document.getElementById('edit-entity-is-potential').checked = entity.isPotential || false;
        
        // Find layer index
        const layerIndex = this.app.ecosystemData.layers.findIndex(layer =>
            layer.entities && layer.entities.some(e => e.id === entity.id)
        );
        document.getElementById('edit-entity-layer').value = layerIndex;
        
        // Show edit interface
        document.getElementById('edit-overlay').classList.add('show');
        document.getElementById('edit-interface').classList.add('show');
    }

    closeEditInterface() {
        document.getElementById('edit-overlay').classList.remove('show');
        document.getElementById('edit-interface').classList.remove('show');
        this.currentEditingEntity = null;
    }

    populateEntityList() {
        const entityList = document.getElementById('entity-list');
        if (!entityList) return;
        
        entityList.innerHTML = '';
        
        Object.values(this.app.entityManager.entities).forEach(entityData => {
            const entity = entityData.data;
            const entityItem = document.createElement('div');
            entityItem.className = 'entity-item';
            
            let typeBadge = '';
            if (entity.isProject) {
                typeBadge = '<span class="entity-type-badge badge-project">Project</span>';
            } else if (entity.isPotential) {
                typeBadge = '<span class="entity-type-badge badge-potential">Potential</span>';
            } else {
                typeBadge = '<span class="entity-type-badge badge-entity">Entity</span>';
            }
            
            entityItem.innerHTML = `
                <div class="entity-info">
                    <div class="entity-name">${entity.name} ${typeBadge}</div>
                    <div class="entity-details">${entity.description}</div>
                </div>
                <div class="entity-actions">
                    <button class="btn-small btn-edit" onclick="ecosystemApp.entityManagementUI.openEditInterface(${JSON.stringify(entity).replace(/"/g, '&quot;')})">Edit</button>
                    <button class="btn-small btn-danger" onclick="ecosystemApp.entityManagementUI.deleteEntity('${entity.id}')">Delete</button>
                </div>
            `;
            
            entityList.appendChild(entityItem);
        });
    }

    populateConnectionDropdowns() {
        const fromSelect = document.getElementById('connection-from');
        const toSelect = document.getElementById('connection-to');
        
        if (!fromSelect || !toSelect) return;
        
        // Clear existing options (except first)
        fromSelect.innerHTML = '<option value="">Select entity...</option>';
        toSelect.innerHTML = '<option value="">Select entity...</option>';
        
        // Add entities to dropdowns
        Object.values(this.app.entityManager.entities).forEach(entity => {
            const option1 = document.createElement('option');
            option1.value = entity.data.id;
            option1.textContent = entity.data.name;
            fromSelect.appendChild(option1);
            
            const option2 = document.createElement('option');
            option2.value = entity.data.id;
            option2.textContent = entity.data.name;
            toSelect.appendChild(option2);
        });
    }

    handleAddConnection(event) {
        event.preventDefault();
        
        const fromId = document.getElementById('connection-from').value;
        const toId = document.getElementById('connection-to').value;
        const type = document.getElementById('connection-type').value;
        
        // Validate
        if (!fromId || !toId || !type) {
            alert('Please fill in all required fields');
            return;
        }
        
        if (fromId === toId) {
            alert('Cannot connect an entity to itself');
            return;
        }
        
        // Check if connection already exists
        const existingConnection = this.app.ecosystemData.connections.find(c => 
            (c.from === fromId && c.to === toId) || (c.from === toId && c.to === fromId)
        );
        if (existingConnection) {
            alert('Connection already exists between these entities');
            return;
        }
        
        // Add connection
        const newConnection = {
            from: fromId,
            to: toId,
            type: type,
            strength: 0.8
        };
        
        this.app.ecosystemData.connections.push(newConnection);
        this.app.connectionManager.createConnection(newConnection);
        this.app.saveData();
        
        // Reset form
        event.target.reset();
        
        // Show success message
        this.showNotification('Connection added successfully');
    }

    toggleManagementPanel() {
        this.managementPanelVisible = !this.managementPanelVisible;
        const panel = document.getElementById('entity-management');
        const toggle = document.getElementById('management-toggle');
        
        if (panel) {
            if (this.managementPanelVisible) {
                panel.classList.add('visible');
                this.populateEntityList();
                this.populateConnectionDropdowns();
            } else {
                panel.classList.remove('visible');
            }
        }
        
        if (toggle) {
            toggle.textContent = this.managementPanelVisible ? '✕ Close' : '⚙️ Manage';
        }
    }

    showNotification(message, duration = 2000) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            padding: 12px 20px;
            background: linear-gradient(135deg, rgba(145, 106, 255, 0.9), rgba(100, 80, 200, 0.9));
            color: white;
            border-radius: 8px;
            z-index: 10000;
            animation: slideInFromRight 0.3s ease;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutToRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, duration);
    }
}
