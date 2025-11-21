const GameState = require('../models/GameState');

class AIController {
    constructor(difficulty = 'easy') {
        this.difficulty = difficulty;
    }

    getAIMove(gameState, player) {
        if (!gameState || gameState.isGameOver()) {
            throw new Error('Invalid game state');
        }

        const validMoves = this.getValidMoves(gameState);
        if (validMoves.length === 0) {
            throw new Error('No valid moves available');
        }

        if (this.difficulty === 'easy') {
            return this.getRandomMove(validMoves);
        } else if (this.difficulty === 'hard') {
            return this.getBestMove(gameState, player);
        }

        return this.getRandomMove(validMoves);
    }

    getValidMoves(gameState) {
        const validMoves = [];
        for (let col = 0; col < gameState.cols; col++) {
            if (gameState.getBoard()[0][col] === 0) {
                validMoves.push(col);
            }
        }
        return validMoves;
    }

    getRandomMove(validMoves) {
        const randomIndex = Math.floor(Math.random() * validMoves.length);
        return validMoves[randomIndex];
    }

    getBestMove(gameState, player) {
        const validMoves = this.getValidMoves(gameState);
        let bestScore = -Infinity;
        let bestMove = validMoves[0];

        for (const col of validMoves) {
            const clonedState = gameState.clone();
            clonedState.makeMove(col);
            
            const score = this.minimax(clonedState, 5, -Infinity, Infinity, false, player.getId());
            
            if (score > bestScore) {
                bestScore = score;
                bestMove = col;
            }
        }

        return bestMove;
    }

       minimax(gameState, depth, alpha, beta, maximizingPlayer, aiPlayerId) {
        if (depth === 0 || gameState.isGameOver()) {
            return this.evaluatePosition(gameState, aiPlayerId);
        }

        const validMoves = this.getValidMoves(gameState);
        
        if (maximizingPlayer) {
            let maxEvaluation = -Infinity;
            for (const col of validMoves) {
                const clonedState = gameState.clone();
                clonedState.makeMove(col);
                const evaluation = this.minimax(clonedState, depth - 1, alpha, beta, false, aiPlayerId);
                maxEvaluation = Math.max(maxEvaluation, evaluation);
                alpha = Math.max(alpha, evaluation);
                if (beta <= alpha) break;
            }
            return maxEvaluation;
        } else {
            let minEvaluation = Infinity;
            for (const col of validMoves) {
                const clonedState = gameState.clone();
                clonedState.makeMove(col);
                const evaluation = this.minimax(clonedState, depth - 1, alpha, beta, true, aiPlayerId);
                minEvaluation = Math.min(minEvaluation, evaluation);
                beta = Math.min(beta, evaluation);
                if (beta <= alpha) break;
            }
            return minEvaluation;
        }
    }


    evaluatePosition(gameState, aiPlayerId) {
        if (gameState.isGameOver()) {
            const winner = gameState.getWinner();
            if (winner === aiPlayerId) return 1000;
            if (winner !== null) return -1000;
            return 0;
        }

        let score = 0;
        const board = gameState.getBoard();
        
        // Center column preference
        const centerCol = Math.floor(gameState.cols / 2);
        for (let row = 0; row < gameState.rows; row++) {
            if (board[row][centerCol] === aiPlayerId) {
                score += 3;
            }
        }

        // Evaluate horizontal, vertical, and diagonal windows
        score += this.evaluateWindows(gameState, aiPlayerId);

        return score;
    }

    evaluateWindows(gameState, aiPlayerId) {
        let score = 0;
        const board = gameState.getBoard();
        const opponentId = aiPlayerId === 1 ? 2 : 1;

        // Horizontal
        for (let row = 0; row < gameState.rows; row++) {
            for (let col = 0; col <= gameState.cols - 4; col++) {
                const window = [board[row][col], board[row][col+1], board[row][col+2], board[row][col+3]];
                score += this.scoreWindow(window, aiPlayerId, opponentId);
            }
        }

        // Vertical
        for (let col = 0; col < gameState.cols; col++) {
            for (let row = 0; row <= gameState.rows - 4; row++) {
                const window = [board[row][col], board[row+1][col], board[row+2][col], board[row+3][col]];
                score += this.scoreWindow(window, aiPlayerId, opponentId);
            }
        }

        // Diagonal (positive slope)
        for (let row = 0; row <= gameState.rows - 4; row++) {
            for (let col = 0; col <= gameState.cols - 4; col++) {
                const window = [board[row][col], board[row+1][col+1], board[row+2][col+2], board[row+3][col+3]];
                score += this.scoreWindow(window, aiPlayerId, opponentId);
            }
        }

        // Diagonal (negative slope)
        for (let row = 3; row < gameState.rows; row++) {
            for (let col = 0; col <= gameState.cols - 4; col++) {
                const window = [board[row][col], board[row-1][col+1], board[row-2][col+2], board[row-3][col+3]];
                score += this.scoreWindow(window, aiPlayerId, opponentId);
            }
        }

        return score;
    }

    scoreWindow(window, aiPlayerId, opponentId) {
        let score = 0;
        const aiCount = window.filter(cell => cell === aiPlayerId).length;
        const opponentCount = window.filter(cell => cell === opponentId).length;
        const emptyCount = window.filter(cell => cell === 0).length;

        if (aiCount === 4) score += 100;
        else if (aiCount === 3 && emptyCount === 1) score += 5;
        else if (aiCount === 2 && emptyCount === 2) score += 2;

        if (opponentCount === 3 && emptyCount === 1) score -= 4;

        return score;
    }

    setDifficulty(difficulty) {
        if (!['easy', 'hard'].includes(difficulty)) {
            throw new Error("Difficulty must be 'easy' or 'hard'");
        }
        this.difficulty = difficulty;
    }

    getDifficulty() {
        return this.difficulty;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = AIController;
}
