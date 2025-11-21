class MoveHistory {
    constructor() {
        this.moves = [];
    }

    addMove(column, player, timestamp = null) {
        if (column === undefined || column === null) {
            throw new Error("Column is required");
        }
        
        if (!player) {
            throw new Error("Player is required");
        }

        const move = {
            column: column,
            player: player,
            timestamp: timestamp || new Date()
        };

        this.moves.push(move);
        return move;
    }

    getLastMove() {
        if (this.moves.length === 0) {
            return null;
        }
        return this.moves[this.moves.length - 1];
    }

    getAllMoves() {
        return [...this.moves];
    }

    clear() {
        this.moves = [];
    }

    getMoveCount() {
        return this.moves.length;
    }

    removeLastMove() {
        if (this.moves.length === 0) {
            return null;
        }
        return this.moves.pop();
    }

    getMoveAt(index) {
        if (index < 0 || index >= this.moves.length) {
            return null;
        }
        return this.moves[index];
    }

    toString() {
        return this.moves.map((move, index) => {
            const playerName = move.player.getName ? move.player.getName() : `Player ${move.player}`;
            return `${index + 1}. ${playerName} -> Column ${move.column}`;
        }).join('\n');
    }
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = MoveHistory;
}
