class StatisticsTracker {
    constructor() {
        this.gameStartTime = null;
        this.gameEndTime = null;
    }

    startTracking() {
        this.gameStartTime = new Date();
        this.gameEndTime = null;
    }

    endTracking() {
        this.gameEndTime = new Date();
    }

    calculateGameStats(gameController) {
        if (!gameController) {
            throw new Error('Game controller is required');
        }

        const gameState = gameController.getGameState();
        const moveHistory = gameController.getMoveHistory();

        if (!gameState || !moveHistory) {
            throw new Error('Invalid game state or move history');
        }

        const stats = {
            totalMoves: moveHistory.getMoveCount(),
            winner: null,
            winnerName: null,
            isDraw: false,
            duration: this.calculateDuration(),
            durationFormatted: this.formatDuration(this.calculateDuration()),
            player1Moves: 0,
            player2Moves: 0,
            averageTimePerMove: 0,
            gameComplete: gameState.isGameOver()
        };

        // Count moves per player
        const allMoves = moveHistory.getAllMoves();
        allMoves.forEach(move => {
            const playerId = move.player.getId ? move.player.getId() : move.player;
            if (playerId === 1) {
                stats.player1Moves++;
            } else if (playerId === 2) {
                stats.player2Moves++;
            }
        });

        // Get winner information
        if (gameState.isGameOver()) {
            const winner = gameController.getWinner();
            if (winner) {
                stats.winner = winner.getId();
                stats.winnerName = winner.getName();
            } else {
                stats.isDraw = true;
            }
        }

        // Calculate average time per move
        if (stats.totalMoves > 0 && stats.duration > 0) {
            stats.averageTimePerMove = Math.round(stats.duration / stats.totalMoves);
        }

        return stats;
    }

    calculateDuration() {
        if (!this.gameStartTime) {
            return 0;
        }

        const endTime = this.gameEndTime || new Date();
        return Math.floor((endTime - this.gameStartTime) / 1000); // Duration in seconds
    }

    formatDuration(seconds) {
        if (seconds < 60) {
            return `${seconds} second${seconds !== 1 ? 's' : ''}`;
        }

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        if (minutes < 60) {
            return `${minutes} minute${minutes !== 1 ? 's' : ''} ${remainingSeconds} second${remainingSeconds !== 1 ? 's' : ''}`;
        }

        const hours = Math.floor(minutes / 60);
        const remainingMinutes = minutes % 60;

        return `${hours} hour${hours !== 1 ? 's' : ''} ${remainingMinutes} minute${remainingMinutes !== 1 ? 's' : ''}`;
    }

    displayStatistics(stats, containerElement) {
        if (!containerElement) {
            return;
        }

        containerElement.innerHTML = '<h3>Game Statistics</h3>';

        const statsDiv = document.createElement('div');
        statsDiv.className = 'statistics-content';

        // Game result
        const resultDiv = document.createElement('div');
        resultDiv.className = 'stat-item result';
        if (stats.gameComplete) {
            if (stats.isDraw) {
                resultDiv.innerHTML = '<strong>Result:</strong> Draw';
            } else {
                resultDiv.innerHTML = `<strong>Winner:</strong> ${stats.winnerName}`;
                resultDiv.classList.add(`player${stats.winner}-win`);
            }
        } else {
            resultDiv.innerHTML = '<strong>Status:</strong> Game in progress';
        }
        statsDiv.appendChild(resultDiv);

        // Total moves
        const movesDiv = document.createElement('div');
        movesDiv.className = 'stat-item';
        movesDiv.innerHTML = `<strong>Total Moves:</strong> ${stats.totalMoves}`;
        statsDiv.appendChild(movesDiv);

        // Player moves
        const player1MovesDiv = document.createElement('div');
        player1MovesDiv.className = 'stat-item player1-stat';
        player1MovesDiv.innerHTML = `<strong>Player 1 Moves:</strong> ${stats.player1Moves}`;
        statsDiv.appendChild(player1MovesDiv);

        const player2MovesDiv = document.createElement('div');
        player2MovesDiv.className = 'stat-item player2-stat';
        player2MovesDiv.innerHTML = `<strong>Player 2 Moves:</strong> ${stats.player2Moves}`;
        statsDiv.appendChild(player2MovesDiv);

        // Duration
        const durationDiv = document.createElement('div');
        durationDiv.className = 'stat-item';
        durationDiv.innerHTML = `<strong>Duration:</strong> ${stats.durationFormatted}`;
        statsDiv.appendChild(durationDiv);

        // Average time per move
        if (stats.averageTimePerMove > 0) {
            const avgTimeDiv = document.createElement('div');
            avgTimeDiv.className = 'stat-item';
            avgTimeDiv.innerHTML = `<strong>Avg Time/Move:</strong> ${stats.averageTimePerMove}s`;
            statsDiv.appendChild(avgTimeDiv);
        }

        containerElement.appendChild(statsDiv);
    }

    reset() {
        this.gameStartTime = null;
        this.gameEndTime = null;
    }

    getStartTime() {
        return this.gameStartTime;
    }

    getEndTime() {
        return this.gameEndTime;
    }

    isTracking() {
        return this.gameStartTime !== null && this.gameEndTime === null;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = StatisticsTracker;
}
