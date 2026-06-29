// ============================================
//  SUDOKU SOLVER — Frontend Logic
// ============================================

// ---- Get elements from HTML ----
var board     = document.getElementById("board");
var solveBtn  = document.getElementById("solveBtn");
var clearBtn  = document.getElementById("clearBtn");
var sampleBtn = document.getElementById("sampleBtn");
var message   = document.getElementById("message");
var statusBar = document.getElementById("statusBar");
var timerEl   = document.getElementById("timer");


// ---- Sample puzzles ----

var samplePuzzles = [
    [
        [5,3,0, 0,7,0, 0,0,0],
        [6,0,0, 1,9,5, 0,0,0],
        [0,9,8, 0,0,0, 0,6,0],
        [8,0,0, 0,6,0, 0,0,3],
        [4,0,0, 8,0,3, 0,0,1],
        [7,0,0, 0,2,0, 0,0,6],
        [0,6,0, 0,0,0, 2,8,0],
        [0,0,0, 4,1,9, 0,0,5],
        [0,0,0, 0,8,0, 0,7,9]
    ],
    [
        [0,0,0, 2,6,0, 7,0,1],
        [6,8,0, 0,7,0, 0,9,0],
        [1,9,0, 0,0,4, 5,0,0],
        [8,2,0, 1,0,0, 0,4,0],
        [0,0,4, 6,0,2, 9,0,0],
        [0,5,0, 0,0,3, 0,2,8],
        [0,0,9, 3,0,0, 0,7,4],
        [0,4,0, 0,5,0, 0,3,6],
        [7,0,3, 0,1,8, 0,0,0]
    ],
    [
        [0,0,0, 6,0,0, 4,0,0],
        [7,0,0, 0,0,3, 6,0,0],
        [0,0,0, 0,9,1, 0,8,0],
        [0,0,0, 0,0,0, 0,0,0],
        [0,5,0, 1,8,0, 0,0,3],
        [0,0,0, 3,0,6, 0,4,5],
        [0,4,0, 2,0,0, 0,6,0],
        [9,0,3, 0,0,0, 0,0,0],
        [0,2,0, 0,0,0, 1,0,0]
    ]
];


// ---- Create the 9x9 grid ----

function createGrid() {
    for (var i = 0; i < 9; i++) {
        for (var j = 0; j < 9; j++) {

            var cell = document.createElement("input");
            cell.type = "text";
            cell.maxLength = 1;
            cell.className = "cell";
            cell.id = "cell-" + i + "-" + j;
            cell.setAttribute("autocomplete", "off");
            cell.setAttribute("inputmode", "numeric");
            cell.setAttribute("aria-label", "Row " + (i + 1) + " Column " + (j + 1));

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
                    this.classList.remove("user-entered");
                } else {
                    this.classList.add("user-entered");
                }
            });

            // arrow key navigation
            cell.addEventListener("keydown", handleArrowKeys);

            board.appendChild(cell);
        }
    }
}


// ---- Arrow key navigation between cells ----

function handleArrowKeys(e) {
    var parts = this.id.split("-");
    var row = parseInt(parts[1]);
    var col = parseInt(parts[2]);
    var targetRow = row;
    var targetCol = col;

    switch (e.key) {
        case "ArrowUp":    targetRow = Math.max(0, row - 1); e.preventDefault(); break;
        case "ArrowDown":  targetRow = Math.min(8, row + 1); e.preventDefault(); break;
        case "ArrowLeft":  targetCol = Math.max(0, col - 1); e.preventDefault(); break;
        case "ArrowRight": targetCol = Math.min(8, col + 1); e.preventDefault(); break;
        default: return;
    }

    document.getElementById("cell-" + targetRow + "-" + targetCol).focus();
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


// ---- Write solved values back to the grid with animation ----

function setGridValues(grid, original) {
    var delay = 0;

    for (var i = 0; i < 9; i++) {
        for (var j = 0; j < 9; j++) {
            var cell = document.getElementById("cell-" + i + "-" + j);
            cell.classList.remove("solving");

            if (original[i][j] === 0) {
                // staggered reveal animation for solved cells
                (function (c, v, d) {
                    setTimeout(function () {
                        c.value = v;
                        c.classList.add("solved");
                    }, d);
                })(cell, grid[i][j], delay);
                delay += 12; // 12ms stagger per cell
            } else {
                cell.value = grid[i][j];
                cell.classList.add("user-entered");
            }
        }
    }
}


// ---- Set a puzzle on the grid ----

function loadPuzzle(puzzle) {
    clearBoard();
    for (var i = 0; i < 9; i++) {
        for (var j = 0; j < 9; j++) {
            var cell = document.getElementById("cell-" + i + "-" + j);
            if (puzzle[i][j] !== 0) {
                cell.value = puzzle[i][j];
                cell.classList.add("user-entered");
            }
        }
    }
}


// ---- Clear the board ----

function clearBoard() {
    for (var i = 0; i < 9; i++) {
        for (var j = 0; j < 9; j++) {
            var cell = document.getElementById("cell-" + i + "-" + j);
            cell.value = "";
            cell.classList.remove("solved", "user-entered", "solving");
        }
    }
}


// ---- Set status ----

function setStatus(text, type) {
    message.textContent = text;
    statusBar.className = "status-bar" + (type ? " " + type : "");
}


// ---- Check if grid is completely empty ----

function isGridEmpty(grid) {
    for (var i = 0; i < 9; i++) {
        for (var j = 0; j < 9; j++) {
            if (grid[i][j] !== 0) return false;
        }
    }
    return true;
}


// ---- Add solving animation to cells ----

function addSolvingAnimation() {
    for (var i = 0; i < 9; i++) {
        for (var j = 0; j < 9; j++) {
            var cell = document.getElementById("cell-" + i + "-" + j);
            if (cell.value === "") {
                cell.classList.add("solving");
            }
        }
    }
}

function removeSolvingAnimation() {
    for (var i = 0; i < 9; i++) {
        for (var j = 0; j < 9; j++) {
            document.getElementById("cell-" + i + "-" + j).classList.remove("solving");
        }
    }
}


// ---- Solve Button: send grid to backend ----

solveBtn.addEventListener("click", function () {
    var grid = getGridValues();

    // validate: don't solve empty grid
    if (isGridEmpty(grid)) {
        setStatus("Please enter some numbers first", "error");
        return;
    }

    // save a copy of the original to know which cells were empty
    var original = grid.map(function (row) {
        return row.slice();
    });

    // update UI to solving state
    setStatus("Solving...", "solving");
    solveBtn.disabled = true;
    solveBtn.classList.add("loading");
    addSolvingAnimation();

    var startTime = performance.now();

    // send the grid to the backend API
    fetch("/api/solve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ grid: grid })
    })
    .then(function (response) {
        return response.json();
    })
    .then(function (data) {
        var elapsed = (performance.now() - startTime).toFixed(0);
        timerEl.textContent = elapsed + "ms";

        removeSolvingAnimation();
        solveBtn.disabled = false;
        solveBtn.classList.remove("loading");

        if (data.solved) {
            setGridValues(data.grid, original);
            setStatus("Solved successfully!", "success");
        } else {
            setStatus(data.error || "No solution exists. Check your input.", "error");
        }
    })
    .catch(function () {
        removeSolvingAnimation();
        solveBtn.disabled = false;
        solveBtn.classList.remove("loading");
        setStatus("Could not connect to server.", "error");
        timerEl.textContent = "";
    });
});


// ---- Clear Button ----

clearBtn.addEventListener("click", function () {
    clearBoard();
    setStatus("Board cleared", "");
    timerEl.textContent = "";

    // reset status after a moment
    setTimeout(function () {
        setStatus("Enter numbers and click Solve", "");
    }, 1500);
});


// ---- Load Sample Button ----

var sampleIndex = 0;
sampleBtn.addEventListener("click", function () {
    loadPuzzle(samplePuzzles[sampleIndex]);
    setStatus("Sample puzzle #" + (sampleIndex + 1) + " loaded", "");
    timerEl.textContent = "";
    sampleIndex = (sampleIndex + 1) % samplePuzzles.length;
});


// ---- Start ----

createGrid();
