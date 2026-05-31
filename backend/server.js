var express = require("express");
var path = require("path");
var { exec } = require("child_process");

var app = express();
var PORT = 3000;

// parse JSON body from frontend
app.use(express.json());

// serve frontend files (index.html, style.css, script.js)
app.use(express.static(path.join(__dirname, "..", "frontend")));


// ---- Solve API ----

app.post("/api/solve", function (req, res) {
    var grid = req.body.grid;

    // check if grid is valid
    if (!grid || grid.length !== 9) {
        return res.json({ solved: false, error: "Invalid grid" });
    }

    // convert 2D array to 81 space-separated numbers
    var input = "";
    for (var i = 0; i < 9; i++) {
        for (var j = 0; j < 9; j++) {
            input += grid[i][j] + " ";
        }
    }

    // run the C++ solver
    var solverPath = path.join(__dirname, "sudoko_algorithm");
    var command = "echo \"" + input.trim() + "\" | " + solverPath + " raw";

    exec(command, function (error, stdout, stderr) {
        if (error) {
            return res.json({ solved: false, error: "Solver failed to run" });
        }

        var output = stdout.trim();

        // check if solver found no solution
        if (output === "NO_SOLUTION") {
            return res.json({ solved: false, error: "No solution exists" });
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
});


// ---- Start Server ----

app.listen(PORT, function () {
    console.log("Sudoku Solver server running at http://localhost:" + PORT);
});
