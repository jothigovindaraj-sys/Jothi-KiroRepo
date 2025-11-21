class GameState {
    constructor(rows = 6, cols = 7) {
        this.rows = rows;
        this.cols = cols;
        this.board = this.createEmptyBoard();
        this.currentPlayer = 1;
        this.gameOver = false;
        this.winner = null;
        this.winningCells = [];
    }

    createEmptyBoard() {
        return Array(this.rows).fill(null).map(() => Array(this.cols).fill(0));
    }

    getBoard() {
        return this.board;
    }

    getCurrentPlayer() {
        return this.currentPlayer;
    }

    makeMove(column) {
        if (this.gameOver) {
            throw new Error("Game is already over");
        }

        if (column < 0 || column >= this.cols) {
            throw new Error("Invalid column");
        }

        const row = this.findLowestEmptyRow(column);
        if (row === -1) {
            throw new Error("Column is full");
        }

        this.board[row][column] = this.currentPlayer;
        
        if (this.checkWin(row, column)) {
            this.gameOver = true;
            this.winner = this.currentPlayer;
            return { success: true, row, column, gameOver: true, winner: this.currentPlayer };
        }

        if (this.checkDraw()) {
            this.gameOver = true;
            return { success: true, row, column, gameOver: true, winner: null };
        }

        this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
        return { success: true, row, column, gameOver: false };
    }

    findLowestEmptyRow(column) {
        for (let row = this.rows - 1; row >= 0; row--) {
            if (this.board[row][column] === 0) {
                return row;
            }
        }
        return -1;
    }

    checkWin(row, col) {
        const player = this.board[row][col];
        
        if (this.checkDirection(row, col, 0, 1, player) ||
            this.checkDirection(row, col, 1, 0, player) ||
            this.checkDirection(row, col, 1, 1, player) ||
            this.checkDirection(row, col, 1, -1, player)) {
            return true;
        }
        
        return false;
    }

    checkDirection(row, col, deltaRow, deltaCol, player) {
        let count = 1;
        const cells = [{row, col}];

        for (let i = 1; i < 4; i++) {
            const newRow = row + i * deltaRow;
            const newCol = col + i * deltaCol;
            if (this.isValidCell(newRow, newCol) && this.board[newRow][newCol] === player) {
                count++;
                cells.push({row: newRow, col: newCol});
            } else {
                break;
            }
        }

        for (let i = 1; i < 4; i++) {
            const newRow = row - i * deltaRow;
            const newCol = col - i * deltaCol;
            if (this.isValidCell(newRow, newCol) && this.board[newRow][newCol] === player) {
                count++;
                cells.push({row: newRow, col: newCol});
            } else {
                break;
            }
        }

        if (count >= 4) {
            this.winningCells = cells;
            return true;
        }
        
        return false;
    }

    isValidCell(row, col) {
        return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
    }

    checkDraw() {
        for (let col = 0; col < this.cols; col++) {
            if (this.board[0][col] === 0) {
                return false;
            }
        }
        return true;
    }

    undoMove() {
        throw new Error("Undo not yet implemented");
    }

    clone() {
        const cloned = new GameState(this.rows, this.cols);
        cloned.board = this.board.map(row => [...row]);
        cloned.currentPlayer = this.currentPlayer;
        cloned.gameOver = this.gameOver;
        cloned.winner = this.winner;
        cloned.winningCells = [...this.winningCells];
        return cloned;
    }

    serialize() {
        return JSON.stringify({
            rows: this.rows,
            cols: this.cols,
            board: this.board,
            currentPlayer: this.currentPlayer,
            gameOver: this.gameOver,
            winner: this.winner,
            winningCells: this.winningCells
        });
    }

    static deserialize(data) {
        const obj = JSON.parse(data);
        const gameState = new GameState(obj.rows, obj.cols);
        gameState.board = obj.board;
        gameState.currentPlayer = obj.currentPlayer;
        gameState.gameOver = obj.gameOver;
        gameState.winner = obj.winner;
        gameState.winningCells = obj.winningCells || [];
        return gameState;
    }

    isGameOver() {
        return this.gameOver;
    }

    getWinner() {
        return this.winner;
    }

    getWinningCells() {
        return this.winningCells;
    }
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = GameState;
}
