// Local Storage Management
export class StorageManager {
    constructor(storageKey = 'ecosystemData') {
        this.storageKey = storageKey;
    }

    // Save data to localStorage
    save(data) {
        try {
            const jsonData = JSON.stringify(data);
            const sizeInMB = new Blob([jsonData]).size / 1024 / 1024;
            
            if (sizeInMB > 5) {
                console.warn(`Data size: ${sizeInMB.toFixed(2)}MB - approaching storage limit`);
            }
            
            localStorage.setItem(this.storageKey, jsonData);
            this.showIndicator('Saved');
            return true;
        } catch (error) {
            if (error.name === 'QuotaExceededError') {
                alert('Storage quota exceeded. Consider exporting your data.');
            }
            console.error('Error saving to localStorage:', error);
            this.showIndicator('Save failed', true);
            return false;
        }
    }

    // Load data from localStorage
    load() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            if (saved) {
                return JSON.parse(saved);
            }
        } catch (error) {
            console.error('Error loading from localStorage:', error);
        }
        return null;
    }

    // Clear localStorage
    clear() {
        localStorage.removeItem(this.storageKey);
        this.showIndicator('Data cleared');
    }

    // Export data to JSON file
    export(data, filename = 'ecosystem-data.json') {
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
    }

    // Import data from file
    async import(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const importedData = JSON.parse(e.target.result);
                    resolve(importedData);
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }

    // Show save indicator
    showIndicator(message, isError = false) {
        const indicator = document.createElement('div');
        indicator.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            padding: 8px 16px;
            background: ${isError ? 'rgba(255,0,0,0.8)' : 'rgba(0,255,0,0.8)'};
            color: white;
            border-radius: 4px;
            z-index: 1000;
            animation: fadeInOut 2s;
        `;
        indicator.textContent = message;
        document.body.appendChild(indicator);
        setTimeout(() => indicator.remove(), 2000);
    }
}

// Create singleton instance
export const storage = new StorageManager();
