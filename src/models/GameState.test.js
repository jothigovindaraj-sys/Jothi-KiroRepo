const GameState = require('./GameState');
const jsc = require('jsverify');

describe('GameState Property-Based Tests', () => {
    
    // Task 2.1: Property tests for game initialization
    describe('Property 1: Game initialization with configuration', () => {
        test('Feature: strategic-board-game, Property 1: Game initialization with configuration - Validates: Requirements 1.4', () => {
            const property = jsc.forall(
                jsc.integer(4, 10),
                jsc.integer(4, 10),
                (rows, cols) => {
                    const game = new GameState(rows, cols);
                    
                    return game.rows === rows &&
                           game.cols === cols &&
                           game.getCurrentPlayer() === 1 &&
                           !game.isGameOver() &&
                           game.getWinner() === null;
                }
            );
            
            jsc.assert(property, { tests: 100 });
        });
    });

    describe('Property 2: New game has empty board', () => {
        test('Feature: strategic-board-game, Property 2: New game has empty board - Validates: Requirements 1.5', () => {
            const property = jsc.forall(
                jsc.integer(4, 10),
                jsc.integer(4, 10),
                (rows, cols) => {
                    const game = new GameState(rows, cols);
                    const board = game.getBoard();
                    
                    for (let r = 0; r < rows; r++) {
                        for (let c = 0; c < cols; c++) {
                            if (board[r][c] !== 0) {
                                return false;
                            }
                        }
                    }
                    return true;
                }
            );
            
            jsc.assert(property, { tests: 100 });
        });
    });

    // Task 2.2: Property tests for move validation
    describe('Property 4: Valid move updates state', () => {
        test('Feature: strategic-board-game, Property 4: Valid move updates state - Validates: Requirements 2.3', () => {
            const property = jsc.forall(
                jsc.integer(0, 6),
                (column) => {
                    const game = new GameState();
                    const initialPlayer = game.getCurrentPlayer();
                    const result = game.makeMove(column);
                    
                    return result.success &&
                           result.column === column &&
                           result.row >= 0 &&
                           result.row < 6 &&
                           game.getBoard()[result.row][column] === initialPlayer;
                }
            );
            
            jsc.assert(property, { tests: 100 });
        });
    });

    describe('Property 5: Invalid moves are rejected', () => {
        test('Feature: strategic-board-game, Property 5: Invalid moves are rejected - Validates: Requirements 2.4', () => {
            const property = jsc.forall(
                jsc.oneof([jsc.integer(-10, -1), jsc.integer(7, 20)]),

                (invalidColumn) => {
                    const game = new GameState();
                    const boardBefore = JSON.stringify(game.getBoard());
                    
                    try {
                        game.makeMove(invalidColumn);
                        return false;
                    } catch (error) {
                        const boardAfter = JSON.stringify(game.getBoard());
                        return boardBefore === boardAfter &&
                               error.message === 'Invalid column';
                    }
                }
            );
            
            jsc.assert(property, { tests: 100 });
        });

        test('Full column rejection', () => {
            const property = jsc.forall(
                jsc.integer(0, 6),
                (column) => {
                    const game = new GameState();
                    
                    for (let i = 0; i < 6; i++) {
                        game.makeMove(column);
                    }
                    
                    const boardBefore = JSON.stringify(game.getBoard());
                    
                    try {
                        game.makeMove(column);
                        return false;
                    } catch (error) {
                        const boardAfter = JSON.stringify(game.getBoard());
                        return boardBefore === boardAfter &&
                               error.message === 'Column is full';
                    }
                }
            );
            
            jsc.assert(property, { tests: 100 });
        });
    });

    // Task 2.3: Property test for win detection
    describe('Property 9: Win detection', () => {
        test('Feature: strategic-board-game, Property 9: Win detection - Validates: Requirements 4.2', () => {
            const game = new GameState();
            
            game.makeMove(0);
            game.makeMove(1);
            game.makeMove(0);
            game.makeMove(1);
            game.makeMove(0);
            game.makeMove(1);
            const result = game.makeMove(0);
            
            expect(result.gameOver).toBe(true);
            expect(result.winner).toBe(1);
            expect(game.isGameOver()).toBe(true);
            expect(game.getWinner()).toBe(1);
            expect(game.getWinningCells().length).toBeGreaterThanOrEqual(4);
        });

        test('Horizontal win detection', () => {
            const game = new GameState();
            
            game.makeMove(0);
            game.makeMove(0);
            game.makeMove(1);
            game.makeMove(1);
            game.makeMove(2);
            game.makeMove(2);
            const result = game.makeMove(3);
            
            expect(result.gameOver).toBe(true);
            expect(result.winner).toBe(1);
        });

        test('Diagonal win detection', () => {
            const game = new GameState();
            
            game.makeMove(0);
            game.makeMove(1);
            game.makeMove(1);
            game.makeMove(2);
            game.makeMove(2);
            game.makeMove(3);
            game.makeMove(2);
            game.makeMove(3);
            game.makeMove(3);
            game.makeMove(0);
            const result = game.makeMove(3);
            
            expect(result.gameOver).toBe(true);
            expect(result.winner).toBe(1);
        });
    });

    // Additional property: Turn switching
    describe('Property 6: Turn switching after move', () => {
        test('Feature: strategic-board-game, Property 6: Turn switching - Validates: Requirements 2.5', () => {
            const property = jsc.forall(
                jsc.array(jsc.integer(0, 6)),
                (moves) => {
                    const game = new GameState();
                    let expectedPlayer = 1;
                    
                    for (const column of moves) {
                        if (game.isGameOver()) break;
                        
                        try {
                            const currentPlayer = game.getCurrentPlayer();
                            if (currentPlayer !== expectedPlayer) {
                                return false;
                            }
                            
                            game.makeMove(column);
                            
                            if (!game.isGameOver()) {
                                expectedPlayer = expectedPlayer === 1 ? 2 : 1;
                            }
                        } catch (error) {
                        }
                    }
                    
                    return true;
                }
            );
            
            jsc.assert(property, { tests: 100 });
        });
    });
});


