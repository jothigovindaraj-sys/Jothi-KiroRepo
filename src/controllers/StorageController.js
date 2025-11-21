class StorageController {
    constructor(storageKey = 'connect-four-saves') {
        this.storageKey = storageKey;
        this.storage = typeof localStorage !== 'undefined' ? localStorage : null;
    }

    saveGame(gameName, gameController) {
        if (!this.storage) {
            throw new Error('localStorage is not available');
        }

        if (!gameName || gameName.trim() === '') {
            throw new Error('Game name is required');
        }

        if (!gameController || !gameController.getGameState()) {
            throw new Error('Invalid game controller');
        }

        const saveData = {
            name: gameName.trim(),
            timestamp: new Date().toISOString(),
            data: gameController.serialize()
        };

        const saves = this.getAllSaves();
        saves[gameName.trim()] = saveData;

        this.storage.setItem(this.storageKey, JSON.stringify(saves));

        return {
            success: true,
            name: gameName.trim(),
            timestamp: saveData.timestamp
        };
    }

    loadGame(gameName) {
        if (!this.storage) {
            throw new Error('localStorage is not available');
        }

        if (!gameName || gameName.trim() === '') {
            throw new Error('Game name is required');
        }

        const saves = this.getAllSaves();
        const saveData = saves[gameName.trim()];

        if (!saveData) {
            throw new Error(`Save game '${gameName}' not found`);
        }

        return saveData.data;
    }

    listSavedGames() {
        if (!this.storage) {
            return [];
        }

        const saves = this.getAllSaves();
        return Object.values(saves).map(save => ({
            name: save.name,
            timestamp: save.timestamp,
            date: new Date(save.timestamp)
        })).sort((a, b) => b.date - a.date);
    }

    deleteGame(gameName) {
        if (!this.storage) {
            throw new Error('localStorage is not available');
        }

        if (!gameName || gameName.trim() === '') {
            throw new Error('Game name is required');
        }

        const saves = this.getAllSaves();
        
        if (!saves[gameName.trim()]) {
            throw new Error(`Save game '${gameName}' not found`);
        }

        delete saves[gameName.trim()];
        this.storage.setItem(this.storageKey, JSON.stringify(saves));

        return {
            success: true,
            name: gameName.trim()
        };
    }

    gameExists(gameName) {
        if (!this.storage) {
            return false;
        }

        const saves = this.getAllSaves();
        return saves.hasOwnProperty(gameName.trim());
    }

    getAllSaves() {
        if (!this.storage) {
            return {};
        }

        const data = this.storage.getItem(this.storageKey);
        
        if (!data) {
            return {};
        }

        try {
            return JSON.parse(data);
        } catch (error) {
            console.error('Error parsing saved games:', error);
            return {};
        }
    }

    clearAllSaves() {
        if (!this.storage) {
            throw new Error('localStorage is not available');
        }

        this.storage.removeItem(this.storageKey);

        return {
            success: true,
            message: 'All saved games cleared'
        };
    }

    getStorageInfo() {
        if (!this.storage) {
            return {
                available: false,
                count: 0,
                size: 0
            };
        }

        const saves = this.getAllSaves();
        const count = Object.keys(saves).length;
        const data = this.storage.getItem(this.storageKey) || '';
        const size = new Blob([data]).size;

        return {
            available: true,
            count: count,
            size: size,
            sizeKB: (size / 1024).toFixed(2)
        };
    }

    exportSave(gameName) {
        const saveData = this.loadGame(gameName);
        const exportData = {
            name: gameName,
            timestamp: new Date().toISOString(),
            data: saveData
        };

        return JSON.stringify(exportData, null, 2);
    }

    importSave(jsonString) {
        if (!jsonString || jsonString.trim() === '') {
            throw new Error('Import data is required');
        }

        let importData;
        try {
            importData = JSON.parse(jsonString);
        } catch (error) {
            throw new Error('Invalid JSON format');
        }

        if (!importData.name || !importData.data) {
            throw new Error('Invalid save data format');
        }

        const saves = this.getAllSaves();
        saves[importData.name] = {
            name: importData.name,
            timestamp: importData.timestamp || new Date().toISOString(),
            data: importData.data
        };

        this.storage.setItem(this.storageKey, JSON.stringify(saves));

        return {
            success: true,
            name: importData.name
        };
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageController;
}
