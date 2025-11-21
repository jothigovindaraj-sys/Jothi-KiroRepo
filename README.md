# Connect Four - Strategic Board Game

A modern, web-based Connect Four game featuring an intelligent AI opponent with multiple difficulty levels. Built with vanilla JavaScript and comprehensive property-based testing.

## 🎮 Features

- **Multiple Game Modes**
  - Human vs Human
  - Human vs AI (Easy/Hard difficulty)
  - Practice mode with undo functionality

- **Intelligent AI**
  - Easy mode: Random valid moves
  - Hard mode: Minimax algorithm with alpha-beta pruning

- **Game Management**
  - Save/Load game states
  - Move history tracking with chronological display
  - Undo moves in practice mode
  - Game statistics and analytics

- **User Interface**
  - Clean, responsive design
  - Visual feedback for moves and wins
  - Real-time game state updates
  - Move history display

## 🚀 Demo

Open `index.html` in your web browser to play immediately - no build step required!

## 📋 Prerequisites

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Node.js (for running tests)

## 🛠️ Installation

1. Clone the repository:

   ```bash
   git clone <your-repo-url>
   cd board-game

2. Install dependencies (for testing):

npm install

3.Open the game:

## Simply open index.html in your browser

## Or use a local server

npx http-server

🧪 Testing
The project includes comprehensive property-based tests using JSVerify:

npm test
Tests cover:

Game initialization and configuration
Move validation and state updates
Win detection across all patterns
Move history tracking and ordering
AI move validity
Save/load functionality

📁 Project Structure
board-game/
├── index.html              # Main HTML file
├── styles.css              # Game styling
├── src/
│   ├── models/
│   │   ├── GameState.js    # Core game logic and state
│   │   ├── Player.js       # Player representation
│   │   └── MoveHistory.js  # Move tracking
│   ├── controllers/
│   │   ├── GameController.js    # Game flow orchestration
│   │   ├── AIController.js      # AI move selection
│   │   └── StorageController.js # Save/load functionality
│   ├── ui/
│   │   └── UIRenderer.js   # DOM manipulation and rendering
│   ├── utils/
│   │   └── StatisticsTracker.js # Game analytics
│   └── app.js              # Application entry point
└── tests/
    └── game.test.js        # Property-based tests
🎯 How to Play
Start a New Game

Select game mode (Human vs Human or Human vs AI)
Choose AI difficulty if playing against computer
Click "New Game"
Make Moves

Click on any column to drop your piece
Pieces fall to the lowest available position
Players alternate turns
Win the Game

Connect four pieces horizontally, vertically, or diagonally
Game detects wins automatically
Additional Features

Use "Undo" to take back moves in practice mode
Save your game to continue later
View move history and statistics
🏗️ Architecture
The application follows a clean architecture pattern:

Models: Pure game logic with no UI dependencies
Controllers: Orchestrate game flow and business logic
UI: Handles rendering and user interactions
Separation of Concerns: Each component has a single responsibility
Key Design Decisions
Property-Based Testing: Validates correctness across input space
Minimax Algorithm: Provides challenging AI opponent
LocalStorage: Enables game persistence without backend
Vanilla JavaScript: No framework dependencies for simplicity
🤝 Contributing
Contributions are welcome! Please feel free to submit a Pull Request.

Fork the repository
Create your feature branch (git checkout -b feature/AmazingFeature)
Commit your changes (git commit -m 'Add some AmazingFeature')
Push to the branch (git push origin feature/AmazingFeature)
Open a Pull Request
📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

🙏 Acknowledgments
Built following formal specification and property-based testing methodology
AI implementation uses classic minimax with alpha-beta pruning
Tested with JSVerify for comprehensive correctness validation

📧 Contact
For questions or feedback, please open an issue on GitHub.

Enjoy the game! 🎲
