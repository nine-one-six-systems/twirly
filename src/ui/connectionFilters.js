export class ConnectionFilters {
    constructor(app) {
        this.app = app;
        
        // Connection type visibility filters
        this.connectionTypeVisibility = {
            data: true,
            services: true,
            financial: true,
            community: true
        };
        
        // Band connection filters
        this.withinBandConnectionsEnabled = true;
        this.crossBandConnectionsEnabled = false; // Controlled by band controls
        
        // Connection strength filters
        this.minConnectionStrength = 0;
        this.maxConnectionStrength = 10;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.createFilterPanel();
    }

    setupEventListeners() {
        // These will be called from HTML onclick handlers
        window.filterConnectionType = (type, visible) => this.filterConnectionType(type, visible);
        window.filterWithinBandConnections = (visible) => this.filterWithinBandConnections(visible);
        window.filterConnectionStrength = (min, max) => this.filterConnectionStrength(min, max);
        window.toggleAllConnectionTypes = (enabled) => this.toggleAllConnectionTypes(enabled);
    }

    createFilterPanel() {
        // Create the connection filter panel
        const panel = document.createElement('div');
        panel.id = 'connection-filters-panel';
        panel.className = 'ui-panel connection-filters-panel';
        panel.style.cssText = `
            position: fixed;
            top: 70px;
            right: 20px;
            width: 280px;
            background: rgba(26, 26, 46, 0.95);
            border: 1px solid var(--border-color);
            border-radius: 8px;
            padding: 20px;
            z-index: 1000;
            display: none;
            backdrop-filter: blur(10px);
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        `;

        panel.innerHTML = `
            <div class="filter-header">
                <h3 style="margin: 0 0 15px 0; color: var(--primary-color); font-size: 16px; font-weight: 600;">
                    🔗 Connection Filters
                </h3>
                <button onclick="this.parentElement.parentElement.style.display='none'" 
                        style="position: absolute; top: 15px; right: 15px; background: none; border: none; color: var(--text-secondary); cursor: pointer; font-size: 18px;">
                    ×
                </button>
            </div>
            
            <div class="filter-section">
                <h4>Connection Types</h4>
                <div class="filter-controls">
                    <label class="filter-checkbox">
                        <input type="checkbox" id="filter-data" checked onchange="filterConnectionType('data', this.checked)">
                        <span class="filter-color" style="background: #4FC3F7;"></span>
                        <span>Data</span>
                    </label>
                    <label class="filter-checkbox">
                        <input type="checkbox" id="filter-services" checked onchange="filterConnectionType('services', this.checked)">
                        <span class="filter-color" style="background: #916AFF;"></span>
                        <span>Services</span>
                    </label>
                    <label class="filter-checkbox">
                        <input type="checkbox" id="filter-financial" checked onchange="filterConnectionType('financial', this.checked)">
                        <span class="filter-color" style="background: #4CAF50;"></span>
                        <span>Financial</span>
                    </label>
                    <label class="filter-checkbox">
                        <input type="checkbox" id="filter-community" checked onchange="filterConnectionType('community', this.checked)">
                        <span class="filter-color" style="background: #FFB74D;"></span>
                        <span>Community</span>
                    </label>
                </div>
                <div class="filter-actions">
                    <button onclick="toggleAllConnectionTypes(true)" class="filter-btn">All</button>
                    <button onclick="toggleAllConnectionTypes(false)" class="filter-btn">None</button>
                </div>
            </div>
            
            <div class="filter-section">
                <h4>Band Connections</h4>
                <div class="filter-controls">
                    <label class="filter-checkbox">
                        <input type="checkbox" id="filter-within-band" checked onchange="filterWithinBandConnections(this.checked)">
                        <span class="filter-color" style="background: #69F0AE;"></span>
                        <span>Within-Band</span>
                    </label>
                    <label class="filter-checkbox">
                        <input type="checkbox" id="filter-cross-band" onchange="toggleCrossBandConnections()">
                        <span class="filter-color" style="background: #FF6B6B;"></span>
                        <span>Cross-Band</span>
                    </label>
                </div>
            </div>
            
            <div class="filter-section">
                <h4>Connection Strength</h4>
                <div class="strength-controls">
                    <div class="strength-range">
                        <label>Min: <span id="min-strength-value">0</span></label>
                        <input type="range" id="min-strength" min="0" max="10" value="0" 
                               oninput="updateStrengthFilter()">
                    </div>
                    <div class="strength-range">
                        <label>Max: <span id="max-strength-value">10</span></label>
                        <input type="range" id="max-strength" min="0" max="10" value="10" 
                               oninput="updateStrengthFilter()">
                    </div>
                </div>
            </div>
            
            <div class="filter-section">
                <h4>Quick Actions</h4>
                <div class="filter-actions">
                    <button onclick="resetConnectionFilters()" class="filter-btn primary">Reset All</button>
                    <button onclick="showOnlyStrongConnections()" class="filter-btn">Strong Only</button>
                    <button onclick="showOnlyWeakConnections()" class="filter-btn">Weak Only</button>
                </div>
            </div>
        `;

        document.body.appendChild(panel);
        
        // Add global functions
        window.updateStrengthFilter = () => this.updateStrengthFilter();
        window.resetConnectionFilters = () => this.resetConnectionFilters();
        window.showOnlyStrongConnections = () => this.showOnlyStrongConnections();
        window.showOnlyWeakConnections = () => this.showOnlyWeakConnections();
    }

    filterConnectionType(type, visible) {
        this.connectionTypeVisibility[type] = visible;
        this.updateConnectionVisibility();
        this.showNotification(
            visible ? 
            `🔗 ${type.charAt(0).toUpperCase() + type.slice(1)} connections enabled` : 
            `🔗 ${type.charAt(0).toUpperCase() + type.slice(1)} connections hidden`
        );
    }

    filterWithinBandConnections(visible) {
        this.withinBandConnectionsEnabled = visible;
        this.updateConnectionVisibility();
        this.showNotification(
            visible ? 
            '🔗 Within-band connections enabled' : 
            '🔗 Within-band connections hidden'
        );
    }

    filterConnectionStrength(min, max) {
        this.minConnectionStrength = min;
        this.maxConnectionStrength = max;
        this.updateConnectionVisibility();
        this.showNotification(
            `🔗 Showing connections with strength ${min}-${max}`
        );
    }

    updateStrengthFilter() {
        const minStrength = parseInt(document.getElementById('min-strength').value);
        const maxStrength = parseInt(document.getElementById('max-strength').value);
        
        document.getElementById('min-strength-value').textContent = minStrength;
        document.getElementById('max-strength-value').textContent = maxStrength;
        
        this.filterConnectionStrength(minStrength, maxStrength);
    }

    toggleAllConnectionTypes(enabled) {
        Object.keys(this.connectionTypeVisibility).forEach(type => {
            this.connectionTypeVisibility[type] = enabled;
            const checkbox = document.getElementById(`filter-${type}`);
            if (checkbox) checkbox.checked = enabled;
        });
        
        this.updateConnectionVisibility();
        this.showNotification(
            enabled ? 
            '🔗 All connection types enabled' : 
            '🔗 All connection types hidden'
        );
    }

    resetConnectionFilters() {
        // Reset connection types
        Object.keys(this.connectionTypeVisibility).forEach(type => {
            this.connectionTypeVisibility[type] = true;
            const checkbox = document.getElementById(`filter-${type}`);
            if (checkbox) checkbox.checked = true;
        });
        
        // Reset band connections
        this.withinBandConnectionsEnabled = true;
        document.getElementById('filter-within-band').checked = true;
        
        // Reset strength filters
        this.minConnectionStrength = 0;
        this.maxConnectionStrength = 10;
        document.getElementById('min-strength').value = 0;
        document.getElementById('max-strength').value = 10;
        document.getElementById('min-strength-value').textContent = '0';
        document.getElementById('max-strength-value').textContent = '10';
        
        this.updateConnectionVisibility();
        this.showNotification('🔗 All connection filters reset');
    }

    showOnlyStrongConnections() {
        this.filterConnectionStrength(7, 10);
        document.getElementById('min-strength').value = 7;
        document.getElementById('max-strength').value = 10;
        document.getElementById('min-strength-value').textContent = '7';
        document.getElementById('max-strength-value').textContent = '10';
    }

    showOnlyWeakConnections() {
        this.filterConnectionStrength(0, 3);
        document.getElementById('min-strength').value = 0;
        document.getElementById('max-strength').value = 3;
        document.getElementById('min-strength-value').textContent = '0';
        document.getElementById('max-strength-value').textContent = '3';
    }

    updateConnectionVisibility() {
        if (!this.app.connectionManager) return;
        
        // Use the new method from ConnectionManager
        this.app.connectionManager.updateConnectionVisibilityWithFilters(this);
    }

    updateConnectionCounts(crossBandCount, withinBandCount) {
        // Update any connection count displays in the UI
        const crossBandDisplay = document.getElementById('cross-band-count');
        const withinBandDisplay = document.getElementById('within-band-count');
        
        if (crossBandDisplay) crossBandDisplay.textContent = crossBandCount;
        if (withinBandDisplay) withinBandDisplay.textContent = withinBandCount;
    }

    toggleFilterPanel() {
        const panel = document.getElementById('connection-filters-panel');
        if (panel) {
            panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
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

    // Get current filter state
    getFilterState() {
        return {
            connectionTypeVisibility: { ...this.connectionTypeVisibility },
            withinBandConnectionsEnabled: this.withinBandConnectionsEnabled,
            crossBandConnectionsEnabled: this.crossBandConnectionsEnabled,
            minConnectionStrength: this.minConnectionStrength,
            maxConnectionStrength: this.maxConnectionStrength
        };
    }

    // Set filter state (useful for loading saved states)
    setFilterState(state) {
        this.connectionTypeVisibility = { ...state.connectionTypeVisibility };
        this.withinBandConnectionsEnabled = state.withinBandConnectionsEnabled;
        this.crossBandConnectionsEnabled = state.crossBandConnectionsEnabled;
        this.minConnectionStrength = state.minConnectionStrength;
        this.maxConnectionStrength = state.maxConnectionStrength;
        
        this.updateConnectionVisibility();
        this.updateUIFromState();
    }

    updateUIFromState() {
        // Update checkboxes
        Object.keys(this.connectionTypeVisibility).forEach(type => {
            const checkbox = document.getElementById(`filter-${type}`);
            if (checkbox) checkbox.checked = this.connectionTypeVisibility[type];
        });
        
        // Update band connection checkboxes
        const withinBandCheckbox = document.getElementById('filter-within-band');
        if (withinBandCheckbox) withinBandCheckbox.checked = this.withinBandConnectionsEnabled;
        
        const crossBandCheckbox = document.getElementById('filter-cross-band');
        if (crossBandCheckbox) crossBandCheckbox.checked = this.crossBandConnectionsEnabled;
        
        // Update strength sliders
        const minStrengthSlider = document.getElementById('min-strength');
        const maxStrengthSlider = document.getElementById('max-strength');
        if (minStrengthSlider) minStrengthSlider.value = this.minConnectionStrength;
        if (maxStrengthSlider) maxStrengthSlider.value = this.maxConnectionStrength;
        
        const minStrengthValue = document.getElementById('min-strength-value');
        const maxStrengthValue = document.getElementById('max-strength-value');
        if (minStrengthValue) minStrengthValue.textContent = this.minConnectionStrength;
        if (maxStrengthValue) maxStrengthValue.textContent = this.maxConnectionStrength;
    }
}
