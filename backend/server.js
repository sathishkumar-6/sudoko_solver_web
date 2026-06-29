// ============================================
//  SUDOKU SOLVER — Backend Server
//  Node.js + Express + C++ Solver
// ============================================

var express = require("express");
var path = require("path");
var { execFile } = require("child_process");
var fs = require("fs");

var app = express();
var PORT = process.env.PORT || 3000;

// Path to the compiled C++ solver binary
var SOLVER_PATH = path.join(__dirname, "sudoko_algorithm");

// ---- Middleware ----

// parse JSON body from frontend
app.use(express.json());

// serve frontend files (index.html, style.css, script.js)
app.use(express.static(path.join(__dirname, "..", "frontend")));


// ---- Health Check ----

app.get("/api/health", function (req, res) {
    var solverExists = fs.existsSync(SOLVER_PATH);
    res.json({
        status: "ok",
        solver: solverExists ? "compiled" : "missing",
        timestamp: new Date().toISOString()
    });
});


// ---- Validate Sudoku Grid ----

function validateGrid(grid) {
    // check basic structure
    if (!Array.isArray(grid) || grid.length !== 9) {
        return "Grid must be a 9x9 array";
    }

    for (var i = 0; i < 9; i++) {
        if (!Array.isArray(grid[i]) || grid[i].length !== 9) {
            return "Each row must have exactly 9 columns";
        }

        for (var j = 0; j < 9; j++) {
            var val = grid[i][j];
            if (typeof val !== "number" || !Number.isInteger(val) || val < 0 || val > 9) {
                return "All values must be integers between 0 and 9";
            }
        }
    }

    // check for duplicate numbers in rows, columns, and 3x3 boxes
    for (var i = 0; i < 9; i++) {
        var rowSeen = {};
        var colSeen = {};

        for (var j = 0; j < 9; j++) {
            // check row
            if (grid[i][j] !== 0) {
                if (rowSeen[grid[i][j]]) {
                    return "Duplicate number " + grid[i][j] + " in row " + (i + 1);
                }
                rowSeen[grid[i][j]] = true;
            }

            // check column
            if (grid[j][i] !== 0) {
                if (colSeen[grid[j][i]]) {
                    return "Duplicate number " + grid[j][i] + " in column " + (i + 1);
                }
                colSeen[grid[j][i]] = true;
            }
        }
    }

    // check 3x3 boxes
    for (var br = 0; br < 9; br += 3) {
        for (var bc = 0; bc < 9; bc += 3) {
            var boxSeen = {};
            for (var i = br; i < br + 3; i++) {
                for (var j = bc; j < bc + 3; j++) {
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

    return null; // no errors
}


// ---- Solve API ----

app.post("/api/solve", function (req, res) {
    var grid = req.body.grid;

    // validate the grid
    var validationError = validateGrid(grid);
    if (validationError) {
        return res.json({ solved: false, error: validationError });
    }

    // check if the solver binary exists
    if (!fs.existsSync(SOLVER_PATH)) {
        return res.json({ solved: false, error: "Solver binary not found. Please compile the C++ solver." });
    }

    // convert 2D array to 81 space-separated numbers for stdin
    var input = "";
    for (var i = 0; i < 9; i++) {
        for (var j = 0; j < 9; j++) {
            input += grid[i][j] + " ";
        }
    }

    // run the C++ solver using execFile (safer than exec)
    var child = execFile(SOLVER_PATH, ["raw"], { timeout: 10000 }, function (error, stdout, stderr) {
        if (error) {
            if (error.killed) {
                return res.json({ solved: false, error: "Solver timed out" });
            }
            return res.json({ solved: false, error: "Solver failed to run" });
        }

        var output = stdout.trim();

        // check if solver found no solution
        if (output === "NO_SOLUTION") {
            return res.json({ solved: false, error: "No solution exists for this puzzle" });
        }

        // parse the 81 numbers back into a 2D array
        var numbers = output.split(" ").filter(function (n) { return n !== ""; });

        if (numbers.length !== 81) {
            return res.json({ solved: false, error: "Unexpected solver output" });
        }

        var solvedGrid = [];
        for (var i = 0; i < 9; i++) {
            var row = [];
            for (var j = 0; j < 9; j++) {
                row.push(parseInt(numbers[i * 9 + j]));
            }
            solvedGrid.push(row);
        }

        res.json({ solved: true, grid: solvedGrid });
    });

    // write the input to the solver's stdin
    child.stdin.write(input.trim());
    child.stdin.end();
});


// ---- Fallback: serve frontend for any unmatched routes ----

app.get("{*path}", function (req, res) {
    res.sendFile(path.join(__dirname, "..", "frontend", "index.html"));
});


// ---- Start Server ----

app.listen(PORT, function () {
    console.log("");
    console.log("  ╔══════════════════════════════════════════╗");
    console.log("  ║        🧩 Sudoku Solver Server           ║");
    console.log("  ╠══════════════════════════════════════════╣");
    console.log("  ║  Local:  http://localhost:" + PORT + "            ║");
    console.log("  ║  Status: Running                         ║");
    console.log("  ╚══════════════════════════════════════════╝");
    console.log("");

    // check if solver binary exists on startup
    if (!fs.existsSync(SOLVER_PATH)) {
        console.log("  ⚠️  Warning: C++ solver binary not found!");
        console.log("  Run: g++ -o backend/sudoko_algorithm backend/sudoko_algorithm.cpp");
        console.log("");
    } else {
        console.log("  ✅ C++ solver binary found and ready.");
        console.log("");
    }
});
