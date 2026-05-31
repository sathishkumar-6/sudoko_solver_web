#include <iostream>
#include <vector>
using namespace std;

const int N = 9;

bool isValid(vector<vector<int>>& board, int row, int col, int num) {
    for (int i = 0; i < N; i++) {
        if (board[row][i] == num) return false;
        if (board[i][col] == num) return false;
    }

    int br = (row / 3) * 3, bc = (col / 3) * 3;
    for (int i = br; i < br + 3; i++)
        for (int j = bc; j < bc + 3; j++)
            if (board[i][j] == num) return false;

    return true;
}

bool solve(vector<vector<int>>& board, int row, int col) {
    if (row == N) return true;

    int nextRow = (col == N - 1) ? row + 1 : row;
    int nextCol = (col == N - 1) ? 0 : col + 1;

    if (board[row][col] != 0)
        return solve(board, nextRow, nextCol);

    for (int num = 1; num <= 9; num++) {
        if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (solve(board, nextRow, nextCol)) return true;

            board[row][col] = 0;  // backtrack
        }
    }

    return false;
}

void printBoard(vector<vector<int>>& board) {
    cout << "\n +-------+-------+-------+\n";
    for (int i = 0; i < N; i++) {
        cout << " | ";
        for (int j = 0; j < N; j++) {
            cout << (board[i][j] == 0 ? "." : to_string(board[i][j])) << " ";
            if ((j + 1) % 3 == 0) cout << "| ";
        }
        cout << "\n";
        if ((i + 1) % 3 == 0) cout << " +-------+-------+-------+\n";
    }
}

int main(int argc, char* argv[]) {
    vector<vector<int>> board(N, vector <int>(N));

    // raw mode: no extra text, just read input and print numbers
    bool rawMode = (argc > 1);

    if (!rawMode)
        cout << "Enter the Sudoku puzzle (use 0 for empty cells):\n";

    for (int i = 0; i < N; i++)
        for (int j = 0; j < N; j++)
            cin >> board[i][j];

    if (solve(board, 0, 0)) {
        if (rawMode) {
            // print 81 numbers separated by spaces (for backend to parse)
            for (int i = 0; i < N; i++)
                for (int j = 0; j < N; j++)
                    cout << board[i][j] << " ";
            cout << "\n";
        } else {
            cout << "\nYour puzzle:";
            printBoard(board);
            cout << "\nSolved:";
            printBoard(board);
        }
    } else {
        if (rawMode)
            cout << "NO_SOLUTION\n";
        else
            cout << "\nNo solution exists.\n";
    }

    return 0;
}
