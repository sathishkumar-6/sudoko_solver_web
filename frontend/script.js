// ---- Get elements from HTML ----
var board = document.getElementById("board");
var solveBtn = document.getElementById("solveBtn");
var clearBtn = document.getElementById("clearBtn");
var message = document.getElementById("message");


// ---- Create the 9x9 grid ----

function createGrid() {
    for (var i = 0; i < 9; i++) {
        for (var j = 0; j < 9; j++) {

            var cell = document.createElement("input");
            cell.type = "text";
            cell.maxLength = 1;
            cell.className = "cell";
            cell.id = "cell-" + i + "-" + j;

            // add thick border after column 2 and 5 (the 3x3 box lines)
            if (j === 2 || j === 5) {
                cell.classList.add("thick-right");
            }

            // add thick border after row 2 and 5
            if (i === 2 || i === 5) {
                cell.classList.add("thick-bottom");
            }

            // only allow numbers 1-9
            cell.addEventListener("input", function () {
                if (!/^[1-9]$/.test(this.value)) {
                    this.value = "";
                }
            });

            board.appendChild(cell);
        }
    }
}


// ---- Read grid values into a 2D array ----

function getGridValues() {
    var grid = [];

    for (var i = 0; i < 9; i++) {
        var row = [];
        for (var j = 0; j < 9; j++) {
            var val = document.getElementById("cell-" + i + "-" + j).value;
            row.push(val === "" ? 0 : parseInt(val));
        }
        grid.push(row);
    }

    return grid;
}


// ---- Write solved values back to the grid ----

function setGridValues(grid, original) {
    for (var i = 0; i < 9; i++) {
        for (var j = 0; j < 9; j++) {
            var cell = document.getElementById("cell-" + i + "-" + j);
            cell.value = grid[i][j];

            // highlight solved cells (cells that were empty before)
            if (original[i][j] === 0) {
                cell.classList.add("solved");
            }
        }
    }
}


// ---- Backtracking Solver (same logic as C++) ----

function isValid(grid, row, col, num) {
    for (var i = 0; i < 9; i++) {
        if (grid[row][i] === num) return false;
        if (grid[i][col] === num) return false;
    }

    var br = Math.floor(row / 3) * 3;
    var bc = Math.floor(col / 3) * 3;

    for (var i = br; i < br + 3; i++) {
        for (var j = bc; j < bc + 3; j++) {
            if (grid[i][j] === num) return false;
        }
    }

    return true;
}

function solve(grid, row, col) {
    if (row === 9) return true;

    var nextRow = (col === 8) ? row + 1 : row;
    var nextCol = (col === 8) ? 0 : col + 1;

    if (grid[row][col] !== 0) {
        return solve(grid, nextRow, nextCol);
    }

    for (var num = 1; num <= 9; num++) {
        if (isValid(grid, row, col, num)) {
            grid[row][col] = num;

            if (solve(grid, nextRow, nextCol)) return true;

            grid[row][col] = 0;  // backtrack
        }
    }

    return false;
}


// ---- Button Handlers ----

solveBtn.addEventListener("click", function () {
    message.textContent = "";
    message.className = "message";

    var grid = getGridValues();

    // save a copy of the original to know which cells were empty
    var original = grid.map(function (row) {
        return row.slice();
    });

    if (solve(grid, 0, 0)) {
        setGridValues(grid, original);
        message.textContent = "Solved!";
    } else {
        message.textContent = "No solution exists. Check your input.";
        message.className = "message error";
    }
});

clearBtn.addEventListener("click", function () {
    for (var i = 0; i < 9; i++) {
        for (var j = 0; j < 9; j++) {
            var cell = document.getElementById("cell-" + i + "-" + j);
            cell.value = "";
            cell.classList.remove("solved");
        }
    }
    message.textContent = "";
});


// ---- Start ----

createGrid();
