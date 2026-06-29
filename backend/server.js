const express = require("express");
const path = require("path");
const { execFile } = require("child_process");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

const SOLVER_PATH = path.join(__dirname, "sudoko_algorithm");

app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "frontend")));

app.get("/api/health", (req, res) => {
    const solverExists = fs.existsSync(SOLVER_PATH);
    res.json({
        status: "ok",
        solver: solverExists ? "compiled" : "missing",
        timestamp: new Date().toISOString()
    });
});

function validateGrid(grid) {
    if (!Array.isArray(grid) || grid.length !== 9) {
        return "Grid must be a 9x9 array";
    }

    for (let i = 0; i < 9; i++) {
        if (!Array.isArray(grid[i]) || grid[i].length !== 9) {
            return "Each row must have exactly 9 columns";
        }

        for (let j = 0; j < 9; j++) {
            const val = grid[i][j];
            if (typeof val !== "number" || !Number.isInteger(val) || val < 0 || val > 9) {
                return "All values must be integers between 0 and 9";
            }
        }
    }

    // Check rows and columns for duplicates
    for (let i = 0; i < 9; i++) {
        const rowSeen = {};
        const colSeen = {};

        for (let j = 0; j < 9; j++) {
            if (grid[i][j] !== 0) {
                if (rowSeen[grid[i][j]]) {
                    return "Duplicate number " + grid[i][j] + " in row " + (i + 1);
                }
                rowSeen[grid[i][j]] = true;
            }

            if (grid[j][i] !== 0) {
                if (colSeen[grid[j][i]]) {
                    return "Duplicate number " + grid[j][i] + " in column " + (i + 1);
                }
                colSeen[grid[j][i]] = true;
            }
        }
    }

    // Check 3x3 sub-grids
    for (let br = 0; br < 9; br += 3) {
        for (let bc = 0; bc < 9; bc += 3) {
            const boxSeen = {};
            for (let i = br; i < br + 3; i++) {
                for (let j = bc; j < bc + 3; j++) {
                    if (grid[i][j] !== 0) {
                        if (boxSeen[grid[i][j]]) {
                            return "Duplicate number " + grid[i][j] + " in 3x3 box";
                        }
                        boxSeen[grid[i][j]] = true;
                    }
                }
            }
        }
    }

    return null;
}

app.post("/api/solve", (req, res) => {
    const grid = req.body.grid;

    const validationError = validateGrid(grid);
    if (validationError) {
        return res.json({ solved: false, error: validationError });
    }

    if (!fs.existsSync(SOLVER_PATH)) {
        return res.json({ solved: false, error: "Solver binary not found. Please compile the C++ solver." });
    }

    let input = "";
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            input += grid[i][j] + " ";
        }
    }

    const child = execFile(SOLVER_PATH, ["raw"], { timeout: 10000 }, (error, stdout, stderr) => {
        if (error) {
            if (error.killed) {
                return res.json({ solved: false, error: "Solver timed out" });
            }
            return res.json({ solved: false, error: "Solver failed to run" });
        }

        const output = stdout.trim();

        if (output === "NO_SOLUTION") {
            return res.json({ solved: false, error: "No solution exists for this puzzle" });
        }

        const numbers = output.split(" ").filter(n => n !== "");

        if (numbers.length !== 81) {
            return res.json({ solved: false, error: "Unexpected solver output" });
        }

        const solvedGrid = [];
        for (let i = 0; i < 9; i++) {
            const row = [];
            for (let j = 0; j < 9; j++) {
                row.push(parseInt(numbers[i * 9 + j]));
            }
            solvedGrid.push(row);
        }

        res.json({ solved: true, grid: solvedGrid });
    });

    child.stdin.write(input.trim());
    child.stdin.end();
});

app.get("{*path}", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "index.html"));
});

app.listen(PORT, () => {
    console.log("Sudoku Solver server running at http://localhost:" + PORT);
});

