const MoveHistory = require('./MoveHistory');
const Player = require('./Player');
const jsc = require('jsverify');

describe('MoveHistory Property-Based Tests', () => {

    describe('Property 15: Move history completeness', () => {
        test('Feature: strategic-board-game, Property 15: Move history completeness - Validates: Requirements 6.5, 8.1', () => {
            const property = jsc.forall(
                jsc.array(jsc.record({
                    column: jsc.integer(0, 6),
                    playerId: jsc.integer(1, 2)
                })),
                (moveData) => {
                    const history = new MoveHistory();
                    const players = [new Player(1, 'Player 1'), new Player(2, 'Player 2')];
                    
                    for (const data of moveData) {
                        const player = players[data.playerId - 1];
                        history.addMove(data.column, player);
                    }
                    
                    const allMoves = history.getAllMoves();
                    return allMoves.length === moveData.length &&
                           history.getMoveCount() === moveData.length;
                }
            );
            
            jsc.assert(property, { tests: 100 });
        });
    });

    describe('Property 17: Move history ordering', () => {
        test('Feature: strategic-board-game, Property 17: Move history ordering - Validates: Requirements 8.2', () => {
            const property = jsc.forall(
                jsc.array(jsc.record({
                    column: jsc.integer(0, 6),
                    playerId: jsc.integer(1, 2)
                })),
                (moveData) => {
                    const history = new MoveHistory();
                    const players = [new Player(1, 'Player 1'), new Player(2, 'Player 2')];
                    const timestamps = [];
                    
                    for (const data of moveData) {
                        const player = players[data.playerId - 1];
                        const move = history.addMove(data.column, player);
                        timestamps.push(move.timestamp.getTime());
                    }
                    
                    for (let i = 1; i < timestamps.length; i++) {
                        if (timestamps[i] < timestamps[i - 1]) {
                            return false;
                        }
                    }
                    
                    return true;
                }
            );
            
            jsc.assert(property, { tests: 100 });
        });
    });

    describe('Property 19: Move attribution', () => {
        test('Feature: strategic-board-game, Property 19: Move attribution - Validates: Requirements 8.4', () => {
            const property = jsc.forall(
                jsc.array(jsc.record({
                    column: jsc.integer(0, 6),
                    playerId: jsc.integer(1, 2)
                })),
                (moveData) => {
                    const history = new MoveHistory();
                    const players = [new Player(1, 'Player 1'), new Player(2, 'Player 2')];
                    
                    for (const data of moveData) {
                        const player = players[data.playerId - 1];
                        history.addMove(data.column, player);
                    }
                    
                    const allMoves = history.getAllMoves();
                    
                    for (let i = 0; i < allMoves.length; i++) {
                        const expectedPlayer = players[moveData[i].playerId - 1];
                        if (allMoves[i].player.getId() !== expectedPlayer.getId()) {
                            return false;
                        }
                        if (allMoves[i].column !== moveData[i].column) {
                            return false;
                        }
                    }
                    
                    return true;
                }
            );
            
            jsc.assert(property, { tests: 100 });
        });
    });

    describe('Additional tests for MoveHistory', () => {
        test('getLastMove returns null for empty history', () => {
            const history = new MoveHistory();
            expect(history.getLastMove()).toBeNull();
        });

        test('getLastMove returns most recent move', () => {
            const history = new MoveHistory();
            const player1 = new Player(1, 'Player 1');
            const player2 = new Player(2, 'Player 2');
            
            history.addMove(0, player1);
            history.addMove(3, player2);
            
            const lastMove = history.getLastMove();
            expect(lastMove.column).toBe(3);
            expect(lastMove.player.getId()).toBe(2);
        });

        test('clear removes all moves', () => {
            const history = new MoveHistory();
            const player = new Player(1, 'Player 1');
            
            history.addMove(0, player);
            history.addMove(1, player);
            history.clear();
            
            expect(history.getMoveCount()).toBe(0);
            expect(history.getLastMove()).toBeNull();
        });

        test('removeLastMove for undo functionality', () => {
            const history = new MoveHistory();
            const player = new Player(1, 'Player 1');
            
            history.addMove(0, player);
            history.addMove(1, player);
            
            const removed = history.removeLastMove();
            
            expect(removed.column).toBe(1);
            expect(history.getMoveCount()).toBe(1);
        });
    });
});
