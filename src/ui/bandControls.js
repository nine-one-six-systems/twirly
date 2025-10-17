export class BandControls {
    constructor(app) {
        this.app = app;
        
        // Band visibility states
        this.bandVisibility = {
            upper: true,
            lower: true
        };
        
        // Separate visibility states for bands and contents
        this.upperBandVisibility = {
            bands: true,
            contents: true
        };
        
        this.lowerBandVisibility = {
            bands: true,
            contents: true
        };
        
        // Cross-band connection visibility (start with it disabled)
        this.crossBandConnectionsEnabled = false;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateBandVisibility();
    }

    setupEventListeners() {
        // These will be called from HTML onclick handlers
        window.toggleUpperBands = () => this.toggleUpperBands();
        window.toggleLowerBands = () => this.toggleLowerBands();
        window.toggleUpperBandRings = () => this.toggleUpperBandRings();
        window.toggleUpperBandContents = () => this.toggleUpperBandContents();
        window.toggleLowerBandRings = () => this.toggleLowerBandRings();
        window.toggleLowerBandContents = () => this.toggleLowerBandContents();
        window.toggleCrossBandConnections = () => this.toggleCrossBandConnections();
    }

    toggleUpperBands() {
        this.bandVisibility.upper = !this.bandVisibility.upper;
        this.updateBandVisibility();
        this.updateButtonState('upper-bands-btn', this.bandVisibility.upper);
        this.showNotification(
            this.bandVisibility.upper ? 
            '🔝 Upper bands enabled' : 
            '🔝 Upper bands hidden'
        );
    }

    toggleLowerBands() {
        // Only allow toggling lower bands if cross-band connections are enabled
        if (!this.crossBandConnectionsEnabled) {
            this.showNotification('⚠️ Enable cross-band connections first to show lower bands');
            return;
        }
        
        this.bandVisibility.lower = !this.bandVisibility.lower;
        this.updateBandVisibility();
        this.updateButtonState('lower-bands-btn', this.bandVisibility.lower);
        this.showNotification(
            this.bandVisibility.lower ? 
            '🔻 Lower bands enabled' : 
            '🔻 Lower bands hidden'
        );
    }

    toggleUpperBandRings() {
        this.upperBandVisibility.bands = !this.upperBandVisibility.bands;
        this.updateBandVisibility();
        this.updateButtonState('upper-rings-btn', this.upperBandVisibility.bands);
        this.showNotification(
            this.upperBandVisibility.bands ? 
            '🔵 Upper band rings enabled' : 
            '🔵 Upper band rings hidden'
        );
    }

    toggleUpperBandContents() {
        this.upperBandVisibility.contents = !this.upperBandVisibility.contents;
        this.updateBandVisibility();
        this.updateButtonState('upper-contents-btn', this.upperBandVisibility.contents);
        this.showNotification(
            this.upperBandVisibility.contents ? 
            '📦 Upper band contents enabled' : 
            '📦 Upper band contents hidden'
        );
    }

    toggleLowerBandRings() {
        // Only allow toggling lower band rings if cross-band connections are enabled
        if (!this.crossBandConnectionsEnabled) {
            this.showNotification('⚠️ Enable cross-band connections first to show lower bands');
            return;
        }
        
        this.lowerBandVisibility.bands = !this.lowerBandVisibility.bands;
        this.updateBandVisibility();
        this.updateButtonState('lower-rings-btn', this.lowerBandVisibility.bands);
        this.showNotification(
            this.lowerBandVisibility.bands ? 
            '🔵 Lower band rings enabled' : 
            '🔵 Lower band rings hidden'
        );
    }

    toggleLowerBandContents() {
        // Only allow toggling lower band contents if cross-band connections are enabled
        if (!this.crossBandConnectionsEnabled) {
            this.showNotification('⚠️ Enable cross-band connections first to show lower bands');
            return;
        }
        
        this.lowerBandVisibility.contents = !this.lowerBandVisibility.contents;
        this.updateBandVisibility();
        this.updateButtonState('lower-contents-btn', this.lowerBandVisibility.contents);
        this.showNotification(
            this.lowerBandVisibility.contents ? 
            '📦 Lower band contents enabled' : 
            '📦 Lower band contents hidden'
        );
    }

    toggleCrossBandConnections() {
        this.crossBandConnectionsEnabled = !this.crossBandConnectionsEnabled;
        
        // When cross-band connections are disabled, hide lower band entities
        if (!this.crossBandConnectionsEnabled) {
            this.hideLowerBandElements();
            this.disableLowerBandButtons();
        } else {
            // Restore visibility based on band visibility settings
            this.updateBandVisibility();
            this.enableLowerBandButtons();
        }
        
        // Update connection visibility
        if (this.app.connectionManager) {
            this.app.connectionManager.setCrossBandConnectionsEnabled(this.crossBandConnectionsEnabled);
        }
        
        // Update connection filters if they exist
        if (this.app.connectionFilters) {
            this.app.connectionFilters.crossBandConnectionsEnabled = this.crossBandConnectionsEnabled;
            this.app.connectionFilters.updateConnectionVisibility();
        }
        
        // Update all UI elements
        this.updateButtonState('cross-band-connections-btn', this.crossBandConnectionsEnabled);
        this.updateButtonState('toolbar-cross-band-btn', this.crossBandConnectionsEnabled);
        
        // Update filter checkbox if it exists
        const filterCheckbox = document.getElementById('filter-cross-band');
        if (filterCheckbox) {
            filterCheckbox.checked = this.crossBandConnectionsEnabled;
        }
        
        this.showNotification(
            this.crossBandConnectionsEnabled ? 
            '🔀 Cross-band connections and lower band enabled' : 
            '🔀 Cross-band connections and lower band hidden'
        );
    }

    hideLowerBandElements() {
        // Hide all lower band entities
        if (this.app.entityManager) {
            Object.values(this.app.entityManager.entities).forEach(entityData => {
                if (entityData.mesh.userData.isLowerBand) {
                    entityData.mesh.visible = false;
                }
            });
        }
        
        // Hide lower band rings
        if (this.app.ringManager) {
            this.app.ringManager.layerRings.forEach(ringElement => {
                if (ringElement.userData.isLowerBand) {
                    ringElement.visible = false;
                }
            });
        }
    }

    disableLowerBandButtons() {
        const lowerBandButtons = ['lower-bands-btn', 'lower-rings-btn', 'lower-contents-btn'];
        lowerBandButtons.forEach(btnId => {
            const btn = document.getElementById(btnId);
            if (btn) {
                btn.classList.remove('active');
                btn.style.opacity = '0.5';
                btn.style.cursor = 'not-allowed';
            }
        });
    }

    enableLowerBandButtons() {
        const lowerBandButtons = ['lower-bands-btn', 'lower-rings-btn', 'lower-contents-btn'];
        lowerBandButtons.forEach(btnId => {
            const btn = document.getElementById(btnId);
            if (btn) {
                btn.style.opacity = '1';
                btn.style.cursor = 'pointer';
                // Restore active state based on actual visibility settings
                if (btnId === 'lower-bands-btn' && this.bandVisibility.lower) btn.classList.add('active');
                if (btnId === 'lower-rings-btn' && this.lowerBandVisibility.bands) btn.classList.add('active');
                if (btnId === 'lower-contents-btn' && this.lowerBandVisibility.contents) btn.classList.add('active');
            }
        });
    }

    updateBandVisibility() {
        // Update ring visibility
        if (this.app.ringManager) {
            this.app.ringManager.layerRings.forEach(ringElement => {
                const isLowerBand = ringElement.userData.isLowerBand;
                let shouldBeVisible = false;
                
                if (isLowerBand) {
                    // Lower band: check overall band visibility, ring visibility, AND cross-band connections
                    shouldBeVisible = this.bandVisibility.lower && 
                                     this.lowerBandVisibility.bands && 
                                     this.crossBandConnectionsEnabled;
                } else {
                    // Upper band: check both overall band visibility and ring visibility
                    shouldBeVisible = this.bandVisibility.upper && this.upperBandVisibility.bands;
                }
                
                ringElement.visible = shouldBeVisible;
            });
        }
        
        // Update entity visibility
        if (this.app.entityManager) {
            Object.values(this.app.entityManager.entities).forEach(entityData => {
                const isLowerBand = entityData.mesh.userData.isLowerBand;
                let shouldBeVisible = false;
                
                if (isLowerBand) {
                    // Lower band: check overall band visibility, content visibility, AND cross-band connections
                    shouldBeVisible = this.bandVisibility.lower && 
                                     this.lowerBandVisibility.contents && 
                                     this.crossBandConnectionsEnabled;
                } else {
                    // Upper band: check both overall band visibility and content visibility
                    shouldBeVisible = this.bandVisibility.upper && this.upperBandVisibility.contents;
                }
                
                entityData.mesh.visible = shouldBeVisible;
            });
        }
        
        // Update connection visibility
        if (this.app.connectionManager) {
            this.app.connectionManager.setCrossBandConnectionsEnabled(this.crossBandConnectionsEnabled);
        }
        
        // Update connection filters if they exist
        if (this.app.connectionFilters) {
            this.app.connectionFilters.crossBandConnectionsEnabled = this.crossBandConnectionsEnabled;
            this.app.connectionFilters.updateConnectionVisibility();
        }
    }

    updateButtonState(buttonId, isActive) {
        const button = document.getElementById(buttonId);
        if (button) {
            if (isActive) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        }
    }

    showNotification(message, duration = 2000) {
        // Create notification element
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
            font-size: 14px;
            font-weight: 500;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutToRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, duration);
    }

    // Get current band visibility state
    getBandVisibilityState() {
        return {
            bandVisibility: this.bandVisibility,
            upperBandVisibility: this.upperBandVisibility,
            lowerBandVisibility: this.lowerBandVisibility,
            crossBandConnectionsEnabled: this.crossBandConnectionsEnabled
        };
    }

    // Set band visibility state (useful for loading saved states)
    setBandVisibilityState(state) {
        this.bandVisibility = { ...state.bandVisibility };
        this.upperBandVisibility = { ...state.upperBandVisibility };
        this.lowerBandVisibility = { ...state.lowerBandVisibility };
        this.crossBandConnectionsEnabled = state.crossBandConnectionsEnabled;
        
        this.updateBandVisibility();
        this.updateAllButtonStates();
    }

    updateAllButtonStates() {
        this.updateButtonState('upper-bands-btn', this.bandVisibility.upper);
        this.updateButtonState('lower-bands-btn', this.bandVisibility.lower);
        this.updateButtonState('upper-rings-btn', this.upperBandVisibility.bands);
        this.updateButtonState('upper-contents-btn', this.upperBandVisibility.contents);
        this.updateButtonState('lower-rings-btn', this.lowerBandVisibility.bands);
        this.updateButtonState('lower-contents-btn', this.lowerBandVisibility.contents);
        this.updateButtonState('cross-band-connections-btn', this.crossBandConnectionsEnabled);
        this.updateButtonState('toolbar-cross-band-btn', this.crossBandConnectionsEnabled);
    }
}
