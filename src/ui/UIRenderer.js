class UIRenderer {
    constructor(boardElement, statusElement, historyElement) {
        this.boardElement = boardElement;
        this.statusElement = statusElement;
        this.historyElement = historyElement;
        this.onColumnClick = null;
    }

    renderBoard(gameState) {
        if (!this.boardElement || !gameState) return;

        this.boardElement.innerHTML = '';
        const board = gameState.getBoard();

        for (let row = 0; row < gameState.rows; row++) {
            for (let col = 0; col < gameState.cols; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;

                const piece = document.createElement('div');
                piece.className = 'piece';

                if (board[row][col] === 1) {
                    piece.classList.add('player1');
                } else if (board[row][col] === 2) {
                    piece.classList.add('player2');
                } else {
                    piece.classList.add('empty');
                }

                cell.appendChild(piece);

                if (row === 0 && !gameState.isGameOver()) {
                    cell.classList.add('clickable');
                    cell.addEventListener('click', () => {
                        if (this.onColumnClick) {
                            this.onColumnClick(col);
                        }
                    });
                }

                this.boardElement.appendChild(cell);
            }
        }

        this.boardElement.style.gridTemplateColumns = `repeat(${gameState.cols}, 1fr)`;
    }

    renderCurrentPlayer(player, gameState) {
        if (!this.statusElement) return;

        if (gameState && gameState.isGameOver()) {
            const winner = gameState.getWinner();
            if (winner === null) {
                this.statusElement.textContent = "Game Over - It's a draw!";
                this.statusElement.className = 'status draw';
            } else {
                const winnerName = winner === 1 ? 'Player 1' : 'Player 2';
                this.statusElement.textContent = `Game Over - ${winnerName} wins!`;
                this.statusElement.className = `status player${winner}-win`;
            }
        } else if (player) {
            this.statusElement.textContent = `Current Turn: ${player.getName()}`;
            this.statusElement.className = `status player${player.getId()}-turn`;
        }
    }

    renderMoveHistory(moveHistory) {
        if (!this.historyElement || !moveHistory) return;

        this.historyElement.innerHTML = '<h3>Move History</h3>';
        const moves = moveHistory.getAllMoves();

        if (moves.length === 0) {
            const emptyMsg = document.createElement('p');
            emptyMsg.textContent = 'No moves yet';
            emptyMsg.className = 'empty-history';
            this.historyElement.appendChild(emptyMsg);
            return;
        }

        const list = document.createElement('ul');
        list.className = 'move-list';

        moves.forEach((move, index) => {
            const item = document.createElement('li');
            const playerName = move.player.getName ? move.player.getName() : `Player ${move.player.getId()}`;
            item.textContent = `${index + 1}. ${playerName} → Column ${move.column + 1}`;
            item.className = `move-item player${move.player.getId ? move.player.getId() : move.player}`;
            list.appendChild(item);
        });

        this.historyElement.appendChild(list);
        this.historyElement.scrollTop = this.historyElement.scrollHeight;
    }

    highlightWinningCells(gameState) {
        if (!gameState || !gameState.isGameOver()) return;

        const winningCells = gameState.getWinningCells();
        if (!winningCells || winningCells.length === 0) return;

        winningCells.forEach(({ row, col }) => {
            const cell = this.boardElement.querySelector(`[data-row="${row}"][data-col="${col}"]`);
            if (cell) {
                cell.classList.add('winning-cell');
                const piece = cell.querySelector('.piece');
                if (piece) {
                    piece.classList.add('winning');
                }
            }
        });
    }

    showValidMoves(validMoves) {
        if (!this.boardElement) return;

        const topCells = this.boardElement.querySelectorAll('[data-row="0"]');
        topCells.forEach(cell => {
            cell.classList.remove('valid-move');
        });

        validMoves.forEach(col => {
            const cell = this.boardElement.querySelector(`[data-row="0"][data-col="${col}"]`);
            if (cell) {
                cell.classList.add('valid-move');
            }
        });
    }

    clearBoard() {
        if (this.boardElement) {
            this.boardElement.innerHTML = '';
        }
        if (this.statusElement) {
            this.statusElement.textContent = '';
        }
        if (this.historyElement) {
            this.historyElement.innerHTML = '<h3>Move History</h3>';
        }
    }

    showMessage(message, type = 'info') {
        if (!this.statusElement) return;

        this.statusElement.textContent = message;
        this.statusElement.className = `status ${type}`;
    }

    setColumnClickHandler(handler) {
        this.onColumnClick = handler;
    }

    disableBoard() {
        if (!this.boardElement) return;

        const clickableCells = this.boardElement.querySelectorAll('.clickable');
        clickableCells.forEach(cell => {
            cell.classList.remove('clickable');
            cell.style.pointerEvents = 'none';
        });
    }

    enableBoard() {
        if (!this.boardElement) return;

        const topCells = this.boardElement.querySelectorAll('[data-row="0"]');
        topCells.forEach(cell => {
            cell.classList.add('clickable');
            cell.style.pointerEvents = 'auto';
        });
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIRenderer;
}
