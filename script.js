// Minesweeper Game Logic

class Minesweeper {
    constructor() {
        this.boardSize = 10;
        this.mineCount = 10;
        this.board = [];
        this.mines = [];
        this.revealed = [];
        this.flagged = [];
        this.gameOver = false;
        this.gameWon = false;
        this.timer = 0;
        this.timerInterval = null;
        
        this.initializeGame();
        this.setupEventListeners();
    }
    
    initializeGame() {
        // Reset game state
        this.board = [];
        this.mines = [];
        this.revealed = [];
        this.flagged = [];
        this.gameOver = false;
        this.gameWon = false;
        this.timer = 0;
        
        // Create empty board
        for (let i = 0; i < this.boardSize; i++) {
            this.board[i] = [];
            this.revealed[i] = [];
            this.flagged[i] = [];
            
            for (let j = 0; j < this.boardSize; j++) {
                this.board[i][j] = 0;
                this.revealed[i][j] = false;
                this.flagged[i][j] = false;
            }
        }
        
        // Place mines randomly
        this.placeMines();
        
        // Calculate numbers for each cell
        this.calculateNumbers();
        
        // Update display
        this.renderBoard();
        this.updateGameInfo();
    }
    
    placeMines() {
        let minesPlaced = 0;
        while (minesPlaced < this.mineCount) {
            const row = Math.floor(Math.random() * this.boardSize);
            const col = Math.floor(Math.random() * this.boardSize);
            
            if (this.board[row][col] !== -1) {
                this.board[row][col] = -1; // -1 represents a mine
                this.mines.push({row, col});
                minesPlaced++;
            }
        }
    }
    
    calculateNumbers() {
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] === -1) continue; // Skip mines
                
                let count = 0;
                // Check all 8 surrounding cells
                for (let di = -1; di <= 1; di++) {
                    for (let dj = -1; dj <= 1; dj++) {
                        if (di === 0 && dj === 0) continue;
                        
                        const ni = i + di;
                        const nj = j + dj;
                        
                        if (ni >= 0 && ni < this.boardSize && nj >= 0 && nj < this.boardSize) {
                            if (this.board[ni][nj] === -1) {
                                count++;
                            }
                        }
                    }
                }
                
                this.board[i][j] = count;
            }
        }
    }
    
    renderBoard() {
        const boardElement = document.getElementById('game-board');
        boardElement.innerHTML = '';
        
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = i;
                cell.dataset.col = j;
                
                if (this.revealed[i][j]) {
                    cell.classList.add('revealed');
                    
                    if (this.board[i][j] === -1) {
                        cell.classList.add('mine');
                        cell.textContent = '💣';
                    } else if (this.board[i][j] > 0) {
                        cell.dataset.value = this.board[i][j];
                        cell.textContent = this.board[i][j];
                    }
                } else if (this.flagged[i][j]) {
                    cell.classList.add('flagged');
                }
                
                boardElement.appendChild(cell);
            }
        }
    }
    
    revealCell(row, col) {
        if (this.gameOver || this.gameWon || this.revealed[row][col] || this.flagged[row][col]) {
            return;
        }
        
        this.revealed[row][col] = true;
        
        // If it's a mine, game over
        if (this.board[row][col] === -1) {
            this.gameOver = true;
            this.revealAllMines();
            return;
        }
        
        // If it's an empty cell, reveal adjacent cells recursively
        if (this.board[row][col] === 0) {
            for (let di = -1; di <= 1; di++) {
                for (let dj = -1; dj <= 1; dj++) {
                    if (di === 0 && dj === 0) continue;
                    
                    const ni = row + di;
                    const nj = col + dj;
                    
                    if (ni >= 0 && ni < this.boardSize && nj >= 0 && nj < this.boardSize) {
                        this.revealCell(ni, nj);
                    }
                }
            }
        }
    }
    
    revealAllMines() {
        for (const mine of this.mines) {
            this.revealed[mine.row][mine.col] = true;
        }
    }
    
    toggleFlag(row, col) {
        if (this.gameOver || this.gameWon || this.revealed[row][col]) {
            return;
        }
        
        this.flagged[row][col] = !this.flagged[row][col];
    }
    
    checkWin() {
        let unrevealedCount = 0;
        
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (!this.revealed[i][j] && this.board[i][j] !== -1) {
                    unrevealedCount++;
                }
            }
        }
        
        if (unrevealedCount === 0) {
            this.gameWon = true;
            // Flag all mines
            for (const mine of this.mines) {
                this.flagged[mine.row][mine.col] = true;
            }
        }
    }
    
    startTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        this.timer = 0;
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateTimer();
        }, 1000);
    }
    
    updateTimer() {
        document.getElementById('timer').textContent = this.timer;
    }
    
    updateMineCount() {
        const remainingMines = this.mineCount - this.flagged.flat().filter(Boolean).length;
        document.getElementById('mine-count').textContent = remainingMines;
    }
    
    updateGameInfo() {
        this.updateMineCount();
        this.updateTimer();
    }
    
    setupEventListeners() {
        const boardElement = document.getElementById('game-board');
        
        boardElement.addEventListener('click', (e) => {
            if (e.target.classList.contains('cell')) {
                const row = parseInt(e.target.dataset.row);
                const col = parseInt(e.target.dataset.col);
                
                if (!this.gameOver && !this.gameWon) {
                    if (!this.timerInterval) {
                        this.startTimer();
                    }
                    this.revealCell(row, col);
                    this.checkWin();
                    this.renderBoard();
                }
            }
        });
        
        boardElement.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            if (e.target.classList.contains('cell')) {
                const row = parseInt(e.target.dataset.row);
                const col = parseInt(e.target.dataset.col);
                
                if (!this.gameOver && !this.gameWon) {
                    this.toggleFlag(row, col);
                    this.renderBoard();
                    this.updateMineCount();
                }
            }
        });
        
        document.getElementById('new-game').addEventListener('click', () => {
            if (this.timerInterval) {
                clearInterval(this.timerInterval);
                this.timerInterval = null;
            }
            this.initializeGame();
        });
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new Minesweeper();
});