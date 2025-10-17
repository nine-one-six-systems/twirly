export class SearchBar {
    constructor(app) {
        this.app = app;
        this.searchInput = null;
        this.matchCount = 0;
        this.currentQuery = '';
        this.originalStates = new Map();
        
        this.init();
    }

    init() {
        this.searchInput = document.getElementById('search-input');
        if (!this.searchInput) {
            console.warn('Search input element not found');
            return;
        }
        
        // Add event listener for search
        this.searchInput.addEventListener('input', (e) => this.handleSearch(e));
        
        // Add clear button functionality
        this.searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.clearSearch();
            }
        });
    }

    handleSearch(event) {
        const query = event.target.value.toLowerCase().trim();
        this.currentQuery = query;
        this.matchCount = 0;
        
        if (!query) {
            this.resetAllEntities();
            this.updateSearchUI();
            return;
        }
        
        // Store original states on first search
        if (this.originalStates.size === 0) {
            this.storeOriginalStates();
        }
        
        // Search through entities
        Object.values(this.app.entityManager.entities).forEach(entityData => {
            const entity = entityData.data;
            const mesh = entityData.mesh;
            
            // Check if entity matches search query
            const nameMatch = entity.name.toLowerCase().includes(query);
            const descriptionMatch = entity.description.toLowerCase().includes(query);
            const sectorMatch = entity.sector.toLowerCase().includes(query);
            
            const matches = nameMatch || descriptionMatch || sectorMatch;
            
            if (matches) {
                this.matchCount++;
                this.highlightEntity(mesh);
            } else {
                this.dimEntity(mesh);
            }
        });
        
        // Update UI with results
        this.updateSearchUI();
    }

    storeOriginalStates() {
        Object.values(this.app.entityManager.entities).forEach(entityData => {
            const mesh = entityData.mesh;
            this.originalStates.set(mesh, {
                scale: mesh.scale.x,
                opacity: mesh.material.opacity,
                transparent: mesh.material.transparent,
                emissiveIntensity: mesh.material.emissiveIntensity
            });
        });
    }

    highlightEntity(mesh) {
        // Highlight matching entities
        mesh.material.emissiveIntensity = 0.3;
        mesh.material.opacity = 1;
        mesh.material.transparent = false;
        
        // Animate scale
        this.animateScale(mesh, 1.2, 200);
        
        // Also highlight connections for this entity
        if (mesh.userData && mesh.userData.id) {
            this.app.connectionManager.highlightConnectionsForEntity(mesh.userData.id);
        }
    }

    dimEntity(mesh) {
        // Dim non-matching entities
        mesh.material.opacity = 0.2;
        mesh.material.transparent = true;
        mesh.material.emissiveIntensity = 0;
        
        // Reduce scale
        this.animateScale(mesh, 0.9, 200);
    }

    resetAllEntities() {
        // Reset all entities to original state
        this.originalStates.forEach((state, mesh) => {
            mesh.material.opacity = state.opacity;
            mesh.material.transparent = state.transparent;
            mesh.material.emissiveIntensity = state.emissiveIntensity;
            this.animateScale(mesh, state.scale, 200);
        });
        
        // Reset connection highlights
        this.app.connectionManager.resetConnectionHighlights();
        
        // Clear stored states
        this.originalStates.clear();
    }

    updateSearchUI() {
        if (!this.searchInput) return;
        
        if (this.currentQuery && this.matchCount > 0) {
            // Found matches - green border
            this.searchInput.style.borderColor = 'rgba(0, 255, 0, 0.5)';
            this.searchInput.style.boxShadow = '0 0 10px rgba(0, 255, 0, 0.3)';
            this.showSearchResult(`${this.matchCount} match${this.matchCount > 1 ? 'es' : ''} found`);
        } else if (this.currentQuery && this.matchCount === 0) {
            // No matches - red border
            this.searchInput.style.borderColor = 'rgba(255, 0, 0, 0.5)';
            this.searchInput.style.boxShadow = '0 0 10px rgba(255, 0, 0, 0.3)';
            this.showSearchResult('No matches found');
        } else {
            // No query - reset
            this.searchInput.style.borderColor = '';
            this.searchInput.style.boxShadow = '';
            this.hideSearchResult();
        }
    }

    showSearchResult(message) {
        // Check if result element exists, if not create it
        let resultEl = document.getElementById('search-result');
        if (!resultEl) {
            resultEl = document.createElement('div');
            resultEl.id = 'search-result';
            resultEl.style.cssText = `
                position: absolute;
                top: 100%;
                left: 0;
                right: 0;
                padding: 8px;
                background: rgba(26, 26, 46, 0.95);
                border: 1px solid rgba(145, 106, 255, 0.3);
                border-top: none;
                border-radius: 0 0 8px 8px;
                color: white;
                font-size: 12px;
                text-align: center;
                z-index: 1001;
            `;
            this.searchInput.parentElement.appendChild(resultEl);
        }
        
        resultEl.textContent = message;
        resultEl.style.display = 'block';
    }

    hideSearchResult() {
        const resultEl = document.getElementById('search-result');
        if (resultEl) {
            resultEl.style.display = 'none';
        }
    }

    clearSearch() {
        this.searchInput.value = '';
        this.currentQuery = '';
        this.matchCount = 0;
        this.resetAllEntities();
        this.updateSearchUI();
    }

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

    // Advanced search features
    getSearchResults() {
        const results = [];
        const query = this.currentQuery.toLowerCase();
        
        if (!query) return results;
        
        Object.values(this.app.entityManager.entities).forEach(entityData => {
            const entity = entityData.data;
            
            const nameMatch = entity.name.toLowerCase().includes(query);
            const descriptionMatch = entity.description.toLowerCase().includes(query);
            const sectorMatch = entity.sector.toLowerCase().includes(query);
            
            if (nameMatch || descriptionMatch || sectorMatch) {
                results.push({
                    entity: entity,
                    mesh: entityData.mesh,
                    relevance: nameMatch ? 3 : (sectorMatch ? 2 : 1)
                });
            }
        });
        
        // Sort by relevance
        results.sort((a, b) => b.relevance - a.relevance);
        
        return results;
    }

    // Navigate through search results
    focusNextResult() {
        const results = this.getSearchResults();
        if (results.length === 0) return;
        
        // Simple implementation - focus on first result
        // Could be enhanced to cycle through results
        const firstResult = results[0];
        this.app.cameraManager.focusOnObject(firstResult.mesh);
        
        // Show details for the focused entity
        if (this.app.detailsPanel) {
            this.app.detailsPanel.showDetails(firstResult.entity);
        }
    }
}
