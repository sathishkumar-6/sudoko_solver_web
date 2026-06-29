# 🧩 Sudoku Solver

A full-stack Sudoku Solver application that combines a **C++ backtracking algorithm** for high-performance puzzle solving with a **modern web interface** built using Node.js and Express.

![Tech Stack](https://img.shields.io/badge/Frontend-HTML%20%7C%20CSS%20%7C%20JS-blue)
![Tech Stack](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-green)
![Tech Stack](https://img.shields.io/badge/Algorithm-C++-red)

---

## ✨ Features

- **⚡ Instant Solving** — C++ backtracking algorithm solves puzzles in milliseconds
- **🎨 Premium Dark UI** — Modern, responsive design with glow effects and animations
- **🔢 Input Validation** — Detects duplicate numbers in rows, columns, and 3x3 boxes
- **📱 Responsive Design** — Works on desktop, tablet, and mobile devices
- **🎯 Arrow Key Navigation** — Navigate the grid using keyboard arrow keys
- **📋 Sample Puzzles** — Load pre-built puzzles to test the solver instantly
- **⏱️ Solve Timer** — Shows how fast the puzzle was solved

---

## 🏗️ Architecture

```
Sudoko_Solver/
├── frontend/
│   ├── index.html          # Main HTML page
│   ├── style.css           # Premium dark theme styles
│   └── script.js           # Frontend logic & API calls
├── backend/
│   ├── server.js           # Express server & API routes
│   ├── sudoko_algorithm.cpp # C++ backtracking solver
│   └── sudoko_algorithm     # Compiled binary (generated)
├── package.json            # Node.js dependencies
├── .gitignore              # Git ignore rules
└── README.md               # This file
```

### How It Works

1. User enters numbers in the 9×9 grid on the web interface
2. Frontend sends the puzzle to the backend via `POST /api/solve`
3. Backend validates the input and pipes it to the compiled C++ solver
4. C++ solver uses a **backtracking algorithm** to find the solution
5. Solution is returned to the frontend and displayed with animations

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v14 or higher)
- **g++** (C++ compiler)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/Sudoko_Solver.git
   cd Sudoko_Solver
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Compile the C++ solver**
   ```bash
   npm run build:solver
   ```

4. **Start the server**
   ```bash
   npm start
   ```

5. **Open in browser**
   ```
   http://localhost:3000
   ```

---

## 📡 API Endpoints

### `POST /api/solve`
Solves a Sudoku puzzle.

**Request Body:**
```json
{
  "grid": [
    [5,3,0, 0,7,0, 0,0,0],
    [6,0,0, 1,9,5, 0,0,0],
    [0,9,8, 0,0,0, 0,6,0],
    [8,0,0, 0,6,0, 0,0,3],
    [4,0,0, 8,0,3, 0,0,1],
    [7,0,0, 0,2,0, 0,0,6],
    [0,6,0, 0,0,0, 2,8,0],
    [0,0,0, 4,1,9, 0,0,5],
    [0,0,0, 0,8,0, 0,7,9]
  ]
}
```

**Response (success):**
```json
{
  "solved": true,
  "grid": [[5,3,4,6,7,8,9,1,2], ...]
}
```

**Response (error):**
```json
{
  "solved": false,
  "error": "Duplicate number 5 in row 1"
}
```

### `GET /api/health`
Health check endpoint.

---

## 🧠 Algorithm

The solver uses a **backtracking algorithm** implemented in C++:

1. Find the next empty cell (value = 0)
2. Try placing numbers 1–9
3. For each number, check if it's valid (no duplicates in row, column, or 3×3 box)
4. If valid, place the number and recursively solve the rest
5. If no number works, **backtrack** (undo) and try the next option

This approach guarantees finding a solution if one exists, with typical solve times under 10ms.

---

## 🛠️ Tech Stack

| Layer      | Technology         |
|------------|-------------------|
| Frontend   | HTML, CSS, JavaScript |
| Backend    | Node.js, Express  |
| Algorithm  | C++ (Backtracking)|
| Transport  | REST API (JSON)   |

---

## 📄 License

This project is licensed under the MIT License.
