const board = document.getElementById("board");
const solveBtn = document.getElementById("solveBtn");
const clearBtn = document.getElementById("clearBtn");
const sampleBtn = document.getElementById("sampleBtn");
const message = document.getElementById("message");
const statusBar = document.getElementById("statusBar");
const timerEl = document.getElementById("timer");

const samplePuzzles = [
    [
        [5, 3, 0, 0, 7, 0, 0, 0, 0],
        [6, 0, 0, 1, 9, 5, 0, 0, 0],
        [0, 9, 8, 0, 0, 0, 0, 6, 0],
        [8, 0, 0, 0, 6, 0, 0, 0, 3],
        [4, 0, 0, 8, 0, 3, 0, 0, 1],
        [7, 0, 0, 0, 2, 0, 0, 0, 6],
        [0, 6, 0, 0, 0, 0, 2, 8, 0],
        [0, 0, 0, 4, 1, 9, 0, 0, 5],
        [0, 0, 0, 0, 8, 0, 0, 7, 9]
    ],
    [
        [0, 0, 0, 2, 6, 0, 7, 0, 1],
        [6, 8, 0, 0, 7, 0, 0, 9, 0],
        [1, 9, 0, 0, 0, 4, 5, 0, 0],
        [8, 2, 0, 1, 0, 0, 0, 4, 0],
        [0, 0, 4, 6, 0, 2, 9, 0, 0],
        [0, 5, 0, 0, 0, 3, 0, 2, 8],
        [0, 0, 9, 3, 0, 0, 0, 7, 4],
        [0, 4, 0, 0, 5, 0, 0, 3, 6],
        [7, 0, 3, 0, 1, 8, 0, 0, 0]
    ],
    [
        [0, 0, 0, 6, 0, 0, 4, 0, 0],
        [7, 0, 0, 0, 0, 3, 6, 0, 0],
        [0, 0, 0, 0, 9, 1, 0, 8, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 5, 0, 1, 8, 0, 0, 0, 3],
        [0, 0, 0, 3, 0, 6, 0, 4, 5],
        [0, 4, 0, 2, 0, 0, 0, 6, 0],
        [9, 0, 3, 0, 0, 0, 0, 0, 0],
        [0, 2, 0, 0, 0, 0, 1, 0, 0]
    ]
];

function createGrid() {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            const cell = document.createElement("input");
            cell.type = "text";
            cell.maxLength = 1;
            cell.className = "cell";
            cell.id = `cell-${i}-${j}`;
            cell.setAttribute("autocomplete", "off");
            cell.setAttribute("inputmode", "numeric");
            cell.setAttribute("aria-label", `Row ${i + 1} Column ${j + 1}`);

            if (j === 2 || j === 5) cell.classList.add("thick-right");
            if (i === 2 || i === 5) cell.classList.add("thick-bottom");

            cell.addEventListener("input", function () {
                if (!/^[1-9]$/.test(this.value)) {
                    this.value = "";
                    this.classList.remove("user-entered");
                } else {
                    this.classList.add("user-entered");
                }
            });

            cell.addEventListener("keydown", handleArrowKeys);
            board.appendChild(cell);
        }
    }
}

function handleArrowKeys(e) {
    const parts = this.id.split("-");
    let row = parseInt(parts[1]);
    let col = parseInt(parts[2]);

    switch (e.key) {
        case "ArrowUp": row = Math.max(0, row - 1); e.preventDefault(); break;
        case "ArrowDown": row = Math.min(8, row + 1); e.preventDefault(); break;
        case "ArrowLeft": col = Math.max(0, col - 1); e.preventDefault(); break;
        case "ArrowRight": col = Math.min(8, col + 1); e.preventDefault(); break;
        default: return;
    }

    document.getElementById(`cell-${row}-${col}`).focus();
}

function getGridValues() {
    const grid = [];
    for (let i = 0; i < 9; i++) {
        const row = [];
        for (let j = 0; j < 9; j++) {
            const val = document.getElementById(`cell-${i}-${j}`).value;
            row.push(val === "" ? 0 : parseInt(val));
        }
        grid.push(row);
    }
    return grid;
}

function setGridValues(grid, original) {
    let delay = 0;
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            const cell = document.getElementById(`cell-${i}-${j}`);
            cell.classList.remove("solving");

            if (original[i][j] === 0) {
                setTimeout(() => {
                    cell.value = grid[i][j];
                    cell.classList.add("solved");
                }, delay);
                delay += 12;
            } else {
                cell.value = grid[i][j];
                cell.classList.add("user-entered");
            }
        }
    }
}

function loadPuzzle(puzzle) {
    clearBoard();
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            const cell = document.getElementById(`cell-${i}-${j}`);
            if (puzzle[i][j] !== 0) {
                cell.value = puzzle[i][j];
                cell.classList.add("user-entered");
            }
        }
    }
}

function clearBoard() {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            const cell = document.getElementById(`cell-${i}-${j}`);
            cell.value = "";
            cell.classList.remove("solved", "user-entered", "solving");
        }
    }
}

function setStatus(text, type) {
    message.textContent = text;
    statusBar.className = "status-bar" + (type ? " " + type : "");
}

function isGridEmpty(grid) {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (grid[i][j] !== 0) return false;
        }
    }
    return true;
}

function addSolvingAnimation() {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            const cell = document.getElementById(`cell-${i}-${j}`);
            if (cell.value === "") {
                cell.classList.add("solving");
            }
        }
    }
}

function removeSolvingAnimation() {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            document.getElementById(`cell-${i}-${j}`).classList.remove("solving");
        }
    }
}

solveBtn.addEventListener("click", () => {
    const grid = getGridValues();

    if (isGridEmpty(grid)) {
        setStatus("Please enter some numbers first", "error");
        return;
    }

    const original = grid.map(row => row.slice());

    setStatus("Solving...", "solving");
    solveBtn.disabled = true;
    solveBtn.classList.add("loading");
    addSolvingAnimation();

    const startTime = performance.now();

    fetch("/api/solve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ grid: grid })
    })
    .then(res => res.json())
    .then(data => {
        const elapsed = (performance.now() - startTime).toFixed(0);
        timerEl.textContent = elapsed + "ms";

        removeSolvingAnimation();
        solveBtn.disabled = false;
        solveBtn.classList.remove("loading");

        if (data.solved) {
            setGridValues(data.grid, original);
            setStatus("Solved successfully!", "success");
        } else {
            setStatus(data.error || "No solution exists for this grid.", "error");
        }
    })
    .catch(() => {
        removeSolvingAnimation();
        solveBtn.disabled = false;
        solveBtn.classList.remove("loading");
        setStatus("Could not connect to server.", "error");
        timerEl.textContent = "";
    });
});

clearBtn.addEventListener("click", () => {
    clearBoard();
    setStatus("Board cleared", "");
    timerEl.textContent = "";

    setTimeout(() => {
        setStatus("Enter numbers and click Solve", "");
    }, 1500);
});

let sampleIndex = 0;
sampleBtn.addEventListener("click", () => {
    loadPuzzle(samplePuzzles[sampleIndex]);
    setStatus(`Sample puzzle #${sampleIndex + 1} loaded`, "");
    timerEl.textContent = "";
    sampleIndex = (sampleIndex + 1) % samplePuzzles.length;
});

createGrid();

