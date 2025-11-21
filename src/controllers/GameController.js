const GameState = require('../models/GameState');
const Player = require('../models/Player');
const MoveHistory = require('../models/MoveHistory');

class GameController {
    constructor() {
        this.gameState = null;
        this.player1 = null;
        this.player2 = null;
        this.moveHistory = null;
        this.gameMode = null;
    }

    startNewGame(config = {}) {
        const { rows = 6, cols = 7, player1Name = 'Player 1', player2Name = 'Player 2', player2IsAI = false, aiDifficulty = 'easy', gameMode = 'human-vs-human' } = config;
        this.gameState = new GameState(rows, cols);
        this.player1 = new Player(1, player1Name, false);
        this.player2 = new Player(2, player2Name, player2IsAI, player2IsAI ? aiDifficulty : null);
        this.moveHistory = new MoveHistory();
        this.gameMode = gameMode;
        return { success: true, gameState: this.gameState, player1: this.player1, player2: this.player2, currentPlayer: this.getCurrentPlayer() };
    }

    handlePlayerMove(column) {
        if (!this.gameState) throw new Error('Game not started');
        if (this.gameState.isGameOver()) throw new Error('Game is already over');
        const currentPlayer = this.getCurrentPlayer();
        const result = this.gameState.makeMove(column);
        this.moveHistory.addMove(column, currentPlayer);
        return { ...result, player: currentPlayer, moveHistory: this.moveHistory.getAllMoves() };
    }

    undo() {
        if (!this.gameState || !this.moveHistory) throw new Error('Game not started');
        if (this.moveHistory.getMoveCount() === 0) throw new Error('No moves to undo');
        const movesToUndo = (this.gameMode === 'human-vs-ai' && this.moveHistory.getMoveCount() >= 2) ? 2 : 1;
        const undoneStates = [];
        for (let i = 0; i < movesToUndo; i++) {
            if (this.moveHistory.getMoveCount() === 0) break;
            const lastMove = this.moveHistory.removeLastMove();
            if (lastMove) {
                this.gameState = new GameState(this.gameState.rows, this.gameState.cols);
                const allMoves = this.moveHistory.getAllMoves();
                for (const move of allMoves) { this.gameState.makeMove(move.column); }
                undoneStates.push(lastMove);
            }
        }
        return { success: true, undoneStates, currentPlayer: this.getCurrentPlayer(), gameState: this.gameState };
    }

    getCurrentPlayer() {
        if (!this.gameState) return null;
        const currentPlayerId = this.gameState.getCurrentPlayer();
        return currentPlayerId === 1 ? this.player1 : this.player2;
    }

    getValidMoves() {
        if (!this.gameState) return [];
        const validMoves = [];
        for (let col = 0; col < this.gameState.cols; col++) {
            if (this.gameState.getBoard()[0][col] === 0) validMoves.push(col);
        }
        return validMoves;
    }

    isGameOver() { return this.gameState ? this.gameState.isGameOver() : false; }
    
    getWinner() {
        if (!this.gameState) return null;
        const winnerId = this.gameState.getWinner();
        if (winnerId === null) return null;
        return winnerId === 1 ? this.player1 : this.player2;
    }
    
    getGameState() { return this.gameState; }
    getMoveHistory() { return this.moveHistory; }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameController;
}