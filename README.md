# Sudoku Solver

A full-stack web application for solving Sudoku puzzles instantly using a C++ backtracking algorithm and a Node.js Express backend.

## Features

- **Instant Solver**: Powered by a compiled C++ backtracking algorithm.
- **Interactive Grid**: 9x9 Sudoku grid with input validation and keyboard navigation (arrow keys).
- **Dark Theme UI**: Clean, responsive web design built with vanilla HTML, CSS, and JavaScript.
- **Sample Puzzles**: Pre-loaded puzzles to quickly test the application.
- **Real-time Feedback**: Timer and status indicators showing execution time and validation state.

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6)
- **Backend**: Node.js, Express.js
- **Algorithm**: C++ (Backtracking)

## Project Structure

```
Sudoko_Solver/
├── backend/
│   ├── server.js            # Express server & API endpoints
│   └── sudoko_algorithm.cpp # C++ Sudoku solving algorithm
├── frontend/
│   ├── index.html           # UI Layout
│   ├── style.css            # Styling
│   └── script.js            # Frontend logic & API handling
├── package.json             # Dependencies & scripts
└── README.md
```

## Setup & Running Locally

### Prerequisites

- Node.js (v14+)
- g++ (C++ Compiler)

### Installation & Execution

1. **Clone the repository**
   ```bash
   git clone https://github.com/sathishkumar-6/sudoko_solver_web.git
   cd Sudoko_Solver
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Compile the C++ Solver**
   ```bash
   npm run build:solver
   ```

4. **Start the application**
   ```bash
   npm start
   ```

5. **Open in Browser**
   Navigate to `http://localhost:3000` in your web browser.

## API Endpoints

- `POST /api/solve` - Accepts a 9x9 array representing the grid and returns the solved puzzle.
- `GET /api/health` - Checks server status and confirms if solver binary is ready.

## Author

Sathish
## deploy link
https://sudoko-solver-web.onrender.com/
