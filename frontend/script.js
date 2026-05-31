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


// ---- Solve Button: send grid to backend ----

solveBtn.addEventListener("click", function () {
    message.textContent = "";
    message.className = "message";

    var grid = getGridValues();

    // save a copy of the original to know which cells were empty
    var original = grid.map(function (row) {
        return row.slice();
    });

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
        if (data.solved) {
            setGridValues(data.grid, original);
            message.textContent = "Solved!";
        } else {
            message.textContent = data.error || "No solution exists. Check your input.";
            message.className = "message error";
        }
    })
    .catch(function () {
        message.textContent = "Could not connect to server.";
        message.className = "message error";
    });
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
