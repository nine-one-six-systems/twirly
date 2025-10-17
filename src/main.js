// Main application entry point
import * as THREE from 'three';
import { SceneManager } from './visualization/scene.js';
import { CameraManager } from './visualization/camera.js';
import { EntityManager } from './visualization/entities.js';
import { ConnectionManager } from './visualization/connections.js';
import { RingManager } from './visualization/rings.js';
import { InteractionManager } from './visualization/interactions.js';
import { StorageManager } from './data/storage.js';
import { EntityManagementUI } from './ui/entityManagement.js';
import { DetailsPanel } from './ui/detailsPanel.js';
import { SearchBar } from './ui/searchBar.js';
import { AdvancedNavigation } from './ui/advancedNavigation.js';
import { Minimap } from './ui/minimap.js';
import { BandControls } from './ui/bandControls.js';
import { ConnectionFilters } from './ui/connectionFilters.js';
import { defaultEcosystemData, sectorColors } from './data/ecosystemData.js';

class EcosystemVisualization {
    constructor() {
        this.renderer = null;
        this.sceneManager = null;
        this.cameraManager = null;
        this.entityManager = null;
        this.connectionManager = null;
        this.ringManager = null;
        this.interactionManager = null;
        this.storageManager = null;
        this.entityManagementUI = null;
        this.detailsPanel = null;
        this.searchBar = null;
        this.advancedNavigation = null;
        this.minimap = null;
        this.bandControls = null;
        this.connectionFilters = null;
        
        this.ecosystemData = null;
        this.sectorColors = sectorColors;
        
        this.settings = {
            connectionsEnabled: true,
            labelsEnabled: true,
            gridEnabled: false,
            upperBandVisible: true,
            lowerBandVisible: true,
            crossBandConnectionsEnabled: false
        };
    }

    init() {
        // Load data
        this.storageManager = new StorageManager();
        this.ecosystemData = this.storageManager.load() || defaultEcosystemData;
        
        // Setup renderer
        this.setupRenderer();
        
        // Setup scene
        this.sceneManager = new SceneManager();
        const scene = this.sceneManager.init();
        
        // Setup camera
        this.cameraManager = new CameraManager(this.renderer);
        const camera = this.cameraManager.init();
        
        // Setup visualization components
        this.setupVisualization();
        
        // Setup interactions
        this.setupInteractions();
        
        // Setup UI components
        this.setupUI();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Start animation loop
        this.animate();
        
        // Update UI stats
        this.updateStats();
        
        console.log('Ecosystem Visualization initialized successfully');
    }
    
    setupUI() {
        // Initialize entity management UI
        this.entityManagementUI = new EntityManagementUI(this);
        
        // Initialize details panel
        this.detailsPanel = new DetailsPanel(this);
        
        // Initialize search bar
        this.searchBar = new SearchBar(this);
        
        // Initialize advanced navigation
        this.advancedNavigation = new AdvancedNavigation(this);
        
        // Initialize minimap
        this.minimap = new Minimap(this);
        
        // Initialize band controls
        this.bandControls = new BandControls(this);
        
        // Initialize connection filters
        this.connectionFilters = new ConnectionFilters(this);
    }

    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true, 
            alpha: true 
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        const container = document.getElementById('canvas-container');
        container.appendChild(this.renderer.domElement);
    }

    setupVisualization() {
        const scene = this.sceneManager.getScene();
        const camera = this.cameraManager.getCamera();
        
        // Create rings/layers
        this.ringManager = new RingManager(scene);
        this.ringManager.createAllRings(this.ecosystemData);
        
        // Create entities
        this.entityManager = new EntityManager(scene, sectorColors);
        this.entityManager.setCamera(camera);
        this.entityManager.createAllEntities(this.ecosystemData);
        
        // Create connections
        this.connectionManager = new ConnectionManager(scene, this.entityManager);
        this.connectionManager.createAllConnections(this.ecosystemData.connections);
        
        // Create grid if needed
        if (this.settings.gridEnabled) {
            this.createGrid();
        }
    }

    setupInteractions() {
        this.interactionManager = new InteractionManager(
            this.cameraManager.getCamera(),
            this.renderer,
            this.entityManager,
            this.connectionManager
        );
        
        // Set up callbacks
        this.interactionManager.onEntitySelected = (entityData) => {
            this.onEntitySelected(entityData);
        };
        
        this.interactionManager.onEntityDeselected = () => {
            this.onEntityDeselected();
        };
        
        this.interactionManager.onFocusEntity = (entity) => {
            this.cameraManager.focusOnObject(entity);
        };
    }

    setupEventListeners() {
        // Window resize
        window.addEventListener('resize', () => this.handleResize());
        
        // Keyboard events
        document.addEventListener('keydown', (e) => this.onKeyDown(e));
    }

    handleResize() {
        this.cameraManager.handleResize();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    onKeyDown(event) {
        // Don't interfere with input fields
        if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
            return;
        }
        
        // Handle Cmd/Ctrl+F for search focus
        if ((event.metaKey || event.ctrlKey) && event.key === 'f') {
            event.preventDefault();
            const searchInput = document.getElementById('search-input');
            if (searchInput) {
                searchInput.focus();
                searchInput.select();
            }
            return;
        }
        
        // Handle Escape to close panels
        if (event.key === 'Escape') {
            if (this.detailsPanel) this.detailsPanel.hideDetails();
            if (this.searchBar) this.searchBar.clearSearch();
            return;
        }
        
        // Handle Enter in search to focus first result
        if (event.key === 'Enter' && document.activeElement?.id === 'search-input') {
            if (this.searchBar) this.searchBar.focusNextResult();
            return;
        }
        
        // Only handle non-navigation keys if not using arrow keys
        if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
            switch(event.key) {
                case '1':
                    this.cameraManager.setExtendedView('orbit');
                    break;
                case '2':
                    this.cameraManager.setExtendedView('top');
                    break;
                case '3':
                    this.cameraManager.setExtendedView('side');
                    break;
                case '4':
                    this.cameraManager.setExtendedView('isometric');
                    break;
                case '5':
                    this.cameraManager.setExtendedView('bottom');
                    break;
                case 'c':
                case 'C':
                    this.toggleConnections();
                    break;
                case 'l':
                case 'L':
                    this.toggleLabels();
                    break;
                case 'g':
                case 'G':
                    this.toggleGrid();
                    break;
                case 'r':
                case 'R':
                    this.resetView();
                    break;
                case 'h':
                case 'H':
                    this.toggleHelp();
                    break;
                case 'm':
                case 'M':
                    // Toggle minimap
                    if (this.minimap) this.minimap.toggle();
                    break;
            }
        }
    }

    // UI Control Methods
    toggleConnections() {
        this.settings.connectionsEnabled = !this.settings.connectionsEnabled;
        this.connectionManager.toggleConnections(this.settings.connectionsEnabled);
        
        // Update UI buttons
        const btn = document.querySelector('#connections-btn');
        if (btn) btn.classList.toggle('active', this.settings.connectionsEnabled);
    }

    toggleLabels() {
        this.settings.labelsEnabled = !this.settings.labelsEnabled;
        this.entityManager.toggleLabels(this.settings.labelsEnabled);
        
        // Update UI buttons
        const btn = document.querySelector('#labels-btn');
        if (btn) btn.classList.toggle('active', this.settings.labelsEnabled);
    }

    toggleGrid() {
        this.settings.gridEnabled = !this.settings.gridEnabled;
        if (this.gridHelper) {
            this.gridHelper.visible = this.settings.gridEnabled;
        } else if (this.settings.gridEnabled) {
            this.createGrid();
        }
        
        // Update UI buttons
        const btn = document.querySelector('#grid-btn');
        if (btn) btn.classList.toggle('active', this.settings.gridEnabled);
    }

    toggleUpperBands() {
        this.settings.upperBandVisible = !this.settings.upperBandVisible;
        this.ringManager.toggleUpperBands(this.settings.upperBandVisible);
        
        // Also toggle entities in upper bands
        Object.values(this.entityManager.entities).forEach(entity => {
            if (!entity.mesh.userData.isLowerBand) {
                entity.mesh.visible = this.settings.upperBandVisible;
            }
        });
    }

    toggleLowerBands() {
        this.settings.lowerBandVisible = !this.settings.lowerBandVisible;
        this.ringManager.toggleLowerBands(this.settings.lowerBandVisible);
        
        // Also toggle entities in lower bands
        Object.values(this.entityManager.entities).forEach(entity => {
            if (entity.mesh.userData.isLowerBand) {
                entity.mesh.visible = this.settings.lowerBandVisible;
            }
        });
    }

    toggleCrossBandConnections() {
        this.settings.crossBandConnectionsEnabled = !this.settings.crossBandConnectionsEnabled;
        this.connectionManager.toggleCrossBandConnections(this.settings.crossBandConnectionsEnabled);
        
        // If disabling cross-band, hide lower bands
        if (!this.settings.crossBandConnectionsEnabled) {
            this.settings.lowerBandVisible = false;
            this.toggleLowerBands();
        }
    }

    toggleService(serviceKey) {
        // Toggle visibility for a specific service sector
        const isVisible = !this.entityManager.entities[Object.keys(this.entityManager.entities)[0]]?.mesh.visible;
        
        this.entityManager.toggleSectorVisibility(serviceKey, isVisible);
        
        // Update legend
        const legendItem = document.querySelector(`#legend-${serviceKey}`);
        if (legendItem) {
            legendItem.classList.toggle('active', isVisible);
        }
    }

    resetView() {
        this.cameraManager.resetView();
    }

    toggleHelp() {
        // Toggle help panel visibility
        const helpPanel = document.getElementById('controls-help');
        if (helpPanel) {
            helpPanel.style.display = helpPanel.style.display === 'none' ? 'block' : 'none';
        }
    }

    createGrid() {
        const gridHelper = new THREE.GridHelper(200, 20, 0x444444, 0x222222);
        gridHelper.position.y = -50;
        this.sceneManager.addToScene(gridHelper);
        this.gridHelper = gridHelper;
    }

    onEntitySelected(entityData) {
        console.log('Entity selected:', entityData);
        
        // Show details panel with entity information
        if (this.detailsPanel) {
            this.detailsPanel.showDetails(entityData);
        }
    }

    onEntityDeselected() {
        console.log('Entity deselected');
        
        // Hide details panel
        if (this.detailsPanel) {
            this.detailsPanel.hideDetails();
        }
    }

    updateStats() {
        const entityCount = document.getElementById('entity-count');
        const connectionCount = document.getElementById('connection-count');
        const layerCount = document.getElementById('layer-count');
        
        if (entityCount) {
            entityCount.textContent = Object.keys(this.entityManager.entities).length;
        }
        if (connectionCount) {
            connectionCount.textContent = this.ecosystemData.connections?.length || 0;
        }
        if (layerCount) {
            layerCount.textContent = this.ecosystemData.layers?.length || 0;
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        const time = Date.now();
        
        // Update camera controls
        this.cameraManager.update();
        
        // Animate entities
        if (this.entityManager) {
            this.entityManager.animateEntities(time);
        }
        
        // Animate connections
        if (this.connectionManager) {
            this.connectionManager.animateConnections(time);
        }
        
        // Animate rings
        if (this.ringManager) {
            this.ringManager.animateRings(time);
        }
        
        // Update interaction camera if needed
        if (this.interactionManager) {
            this.interactionManager.setCamera(this.cameraManager.getCamera());
        }
        
        // Render scene
        this.renderer.render(
            this.sceneManager.getScene(),
            this.cameraManager.getCamera()
        );
    }

    // Public methods for UI interactions
    exportData() {
        this.storageManager.export(this.ecosystemData);
    }

    async importData(file) {
        try {
            const data = await this.storageManager.import(file);
            this.ecosystemData = data;
            this.storageManager.save(data);
            location.reload(); // Reload to apply changes
        } catch (error) {
            console.error('Error importing data:', error);
            alert('Error importing data: ' + error.message);
        }
    }

    saveData() {
        this.storageManager.save(this.ecosystemData);
    }

    // Add entity management methods
    showAddInterface() {
        // This would open the add entity interface
        console.log('Add entity interface not yet implemented');
        alert('Add entity interface coming soon! This will allow you to add new entities.');
    }
}

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new EcosystemVisualization();
    app.init();
    
    // Expose app to window for debugging and UI interactions
    window.ecosystemApp = app;
    
    console.log('App initialized and available as window.ecosystemApp');
});
