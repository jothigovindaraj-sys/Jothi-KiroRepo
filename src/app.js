// Import all components
const GameController = require('./controllers/GameController');
const AIController = require('./controllers/AIController');
const StorageController = require('./controllers/StorageController');
const UIRenderer = require('./ui/UIRenderer');
const StatisticsTracker = require('./utils/StatisticsTracker');

class ConnectFourApp {
    constructor() {
        this.gameController = null;
        this.aiController = null;
        this.storageController = new StorageController();
        this.uiRenderer = null;
        this.statisticsTracker = new StatisticsTracker();
        this.gameMode = 'human-vs-human';
        this.aiDifficulty = 'easy';
    }

    initialize() {
        // Initialize UI elements
        const boardElement = document.getElementById('game-board');
        const statusElement = document.getElementById('game-status');
        const historyElement = document.getElementById('move-history');
        const statsElement = document.getElementById('game-stats');

        this.uiRenderer = new UIRenderer(boardElement, statusElement, historyElement);
        this.statsElement = statsElement;

        // Set up event listeners
        this.setupEventListeners();

        // Start a new game
        this.startNewGame();
    }

    setupEventListeners() {
        // New game button
        const newGameBtn = document.getElementById('new-game-btn');
        if (newGameBtn) {
            newGameBtn.addEventListener('click', () => this.startNewGame());
        }

        // Undo button
        const undoBtn = document.getElementById('undo-btn');
        if (undoBtn) {
            undoBtn.addEventListener('click', () => this.handleUndo());
        }

        // Save game button
        const saveBtn = document.getElementById('save-game-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.handleSaveGame());
        }

        // Load game button
        const loadBtn = document.getElementById('load-game-btn');
        if (loadBtn) {
            loadBtn.addEventListener('click', () => this.handleLoadGame());
        }

        // Game mode selection
        const gameModeSelect = document.getElementById('game-mode');
        if (gameModeSelect) {
            gameModeSelect.addEventListener('change', (e) => {
                this.gameMode = e.target.value;
            });
        }

        // AI difficulty selection
        const difficultySelect = document.getElementById('ai-difficulty');
        if (difficultySelect) {
            difficultySelect.addEventListener('change', (e) => {
                this.aiDifficulty = e.target.value;
                if (this.aiController) {
                    this.aiController.setDifficulty(e.target.value);
                }
            });
        }

        // Column click handler
        this.uiRenderer.setColumnClickHandler((column) => this.handlePlayerMove(column));
    }

    startNewGame() {
        const config = {
            player1Name: 'Player 1',
            player2Name: this.gameMode === 'human-vs-ai' ? 'AI' : 'Player 2',
            player2IsAI: this.gameMode === 'human-vs-ai',
            aiDifficulty: this.aiDifficulty,
            gameMode: this.gameMode
        };

        this.gameController = new GameController();
        this.gameController.startNewGame(config);

        if (this.gameMode === 'human-vs-ai') {
            this.aiController = new AIController(this.aiDifficulty);
        }

        this.statisticsTracker.reset();
        this.statisticsTracker.startTracking();

        this.updateUI();
        this.uiRenderer.showMessage('New game started!', 'info');
    }

    handlePlayerMove(column) {
        if (!this.gameController || this.gameController.isGameOver()) {
            return;
        }

        try {
            const result = this.gameController.handlePlayerMove(column);
            this.updateUI();

            if (result.gameOver) {
                this.handleGameOver();
            } else if (this.gameMode === 'human-vs-ai' && !this.gameController.isGameOver()) {
                // AI's turn
                setTimeout(() => this.handleAIMove(), 500);
            }
        } catch (error) {
            this.uiRenderer.showMessage(error.message, 'error');
        }
    }

    handleAIMove() {
        if (!this.aiController || !this.gameController || this.gameController.isGameOver()) {
            return;
        }

        try {
            this.uiRenderer.disableBoard();
            const gameState = this.gameController.getGameState();
            const aiPlayer = this.gameController.getCurrentPlayer();
            
            const column = this.aiController.getAIMove(gameState, aiPlayer);
            const result = this.gameController.handlePlayerMove(column);
            
            this.updateUI();
            this.uiRenderer.enableBoard();

            if (result.gameOver) {
                this.handleGameOver();
            }
        } catch (error) {
            this.uiRenderer.showMessage(error.message, 'error');
            this.uiRenderer.enableBoard();
        }
    }

    handleUndo() {
        if (!this.gameController) {
            return;
        }

        try {
            this.gameController.undo();
            this.updateUI();
            this.uiRenderer.showMessage('Move undone', 'info');
        } catch (error) {
            this.uiRenderer.showMessage(error.message, 'error');
        }
    }

    handleGameOver() {
        this.statisticsTracker.endTracking();
        const stats = this.statisticsTracker.calculateGameStats(this.gameController);
        this.statisticsTracker.displayStatistics(stats, this.statsElement);
        
        const gameState = this.gameController.getGameState();
        this.uiRenderer.highlightWinningCells(gameState);
        this.uiRenderer.disableBoard();
    }

    handleSaveGame() {
        if (!this.gameController) {
            this.uiRenderer.showMessage('No game to save', 'error');
            return;
        }

        const gameName = prompt('Enter a name for this save:');
        if (!gameName) {
            return;
        }

        try {
            this.storageController.saveGame(gameName, this.gameController);
            this.uiRenderer.showMessage(`Game saved as "${gameName}"`, 'success');
        } catch (error) {
            this.uiRenderer.showMessage(error.message, 'error');
        }
    }

    handleLoadGame() {
        const saves = this.storageController.listSavedGames();
        
        if (saves.length === 0) {
            this.uiRenderer.showMessage('No saved games found', 'info');
            return;
        }

        const saveList = saves.map((save, index) => 
            `${index + 1}. ${save.name} (${new Date(save.timestamp).toLocaleString()})`
        ).join('\n');

        const gameName = prompt(`Select a game to load:\n\n${saveList}\n\nEnter the game name:`);
        if (!gameName) {
            return;
        }

        try {
            const saveData = this.storageController.loadGame(gameName);
            this.gameController = GameController.deserialize(saveData);
            
            this.gameMode = this.gameController.gameMode;
            if (this.gameMode === 'human-vs-ai') {
                const aiPlayer = this.gameController.player2;
                this.aiController = new AIController(aiPlayer.getDifficulty());
            }

            this.updateUI();
            this.uiRenderer.showMessage(`Game "${gameName}" loaded`, 'success');
        } catch (error) {
            this.uiRenderer.showMessage(error.message, 'error');
        }
    }

    updateUI() {
        if (!this.gameController) {
            return;
        }

        const gameState = this.gameController.getGameState();
        const currentPlayer = this.gameController.getCurrentPlayer();
        const moveHistory = this.gameController.getMoveHistory();
        const validMoves = this.gameController.getValidMoves();

        this.uiRenderer.renderBoard(gameState);
        this.uiRenderer.renderCurrentPlayer(currentPlayer, gameState);
        this.uiRenderer.renderMoveHistory(moveHistory);
        this.uiRenderer.showValidMoves(validMoves);

        // Update statistics
        if (this.statsElement) {
            const stats = this.statisticsTracker.calculateGameStats(this.gameController);
            this.statisticsTracker.displayStatistics(stats, this.statsElement);
        }
    }
}

// Initialize app when DOM is ready
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        const app = new ConnectFourApp();
        app.initialize();
    });
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ConnectFourApp;
}
