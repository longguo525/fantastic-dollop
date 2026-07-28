// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game variables
const paddleHeight = 80;
const paddleWidth = 10;
const ballSize = 5;
const ballSpeed = 4;

let gameRunning = false;
let playerScore = 0;
let computerScore = 0;
let currentDifficulty = 'medium';

// Difficulty settings
const difficultySettings = {
    easy: {
        name: '简单',
        aiSpeed: 2.5,
        aiReactionZone: 60,
        playerSpeedBonus: 1.5
    },
    medium: {
        name: '中等',
        aiSpeed: 5,
        aiReactionZone: 35,
        playerSpeedBonus: 1
    },
    hard: {
        name: '困难',
        aiSpeed: 6.5,
        aiReactionZone: 20,
        playerSpeedBonus: 0.8
    }
};

let currentSettings = difficultySettings.medium;

// Paddle objects
const player = {
    x: 10,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    speed: 6
};

const computer = {
    x: canvas.width - paddleWidth - 10,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    speed: 5
};

// Ball object
let ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    dx: ballSpeed,
    dy: ballSpeed,
    size: ballSize,
    maxSpeed: 7
};

// Keyboard input
const keys = {
    ArrowUp: false,
    ArrowDown: false,
    w: false,
    s: false
};

// Mouse input
let mouseY = canvas.height / 2;

// Event listeners
document.addEventListener('keydown', (e) => {
    if (e.key === ' ') {
        e.preventDefault();
        gameRunning = !gameRunning;
    }
    if (e.key === 'ArrowUp' || e.key === 'w') keys.ArrowUp = true;
    if (e.key === 'ArrowDown' || e.key === 's') keys.ArrowDown = true;
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'w') keys.ArrowUp = false;
    if (e.key === 'ArrowDown' || e.key === 's') keys.ArrowDown = false;
});

document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseY = e.clientY - rect.top;
});

// Start game with difficulty
function startGame(difficulty) {
    currentDifficulty = difficulty;
    currentSettings = difficultySettings[difficulty];
    computer.speed = currentSettings.aiSpeed;
    player.speed = 6 * currentSettings.playerSpeedBonus;
    
    // Show game container, hide menu
    document.getElementById('difficultyMenu').style.display = 'none';
    document.getElementById('gameContainer').style.display = 'block';
    document.getElementById('difficultyDisplay').textContent = `难度: ${currentSettings.name}`;
    
    // Reset game
    resetBall();
    playerScore = 0;
    computerScore = 0;
    document.getElementById('playerScore').textContent = '0';
    document.getElementById('computerScore').textContent = '0';
}

// Back to menu
function backToMenu() {
    gameRunning = false;
    document.getElementById('difficultyMenu').style.display = 'flex';
    document.getElementById('gameContainer').style.display = 'none';
}

// Update player paddle position
function updatePlayer() {
    // Use mouse input
    const targetY = mouseY - paddleHeight / 2;
    player.y = Math.max(0, Math.min(canvas.height - paddleHeight, targetY));

    // Also allow arrow keys
    if (keys.ArrowUp) {
        player.y = Math.max(0, player.y - player.speed);
    }
    if (keys.ArrowDown) {
        player.y = Math.min(canvas.height - paddleHeight, player.y + player.speed);
    }
}

// Update computer paddle (AI)
function updateComputer() {
    const computerCenter = computer.y + computer.height / 2;
    const ballCenter = ball.y;
    const reactionZone = currentSettings.aiReactionZone;

    if (computerCenter < ballCenter - reactionZone) {
        computer.y = Math.min(canvas.height - computer.height, computer.y + computer.speed);
    } else if (computerCenter > ballCenter + reactionZone) {
        computer.y = Math.max(0, computer.y - computer.speed);
    }
}

// Update ball position
function updateBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Top and bottom wall collision
    if (ball.y - ball.size < 0 || ball.y + ball.size > canvas.height) {
        ball.dy = -ball.dy;
        // Keep ball in bounds
        if (ball.y - ball.size < 0) ball.y = ball.size;
        if (ball.y + ball.size > canvas.height) ball.y = canvas.height - ball.size;
    }

    // Paddle collision detection
    if (checkPaddleCollision(player)) {
        ball.dx = Math.abs(ball.dx);
        ball.x = player.x + player.width + ball.size;
        // Add spin based on paddle position
        const deltaY = (player.y + paddleHeight / 2) - ball.y;
        ball.dy += deltaY * 0.05;
        ball.dx += 0.5; // Increase speed gradually
    }

    if (checkPaddleCollision(computer)) {
        ball.dx = -Math.abs(ball.dx);
        ball.x = computer.x - ball.size;
        // Add spin based on paddle position
        const deltaY = (computer.y + paddleHeight / 2) - ball.y;
        ball.dy += deltaY * 0.05;
        ball.dx -= 0.5; // Increase speed gradually
    }

    // Cap ball speed
    const speed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
    if (speed > ball.maxSpeed) {
        ball.dx = (ball.dx / speed) * ball.maxSpeed;
        ball.dy = (ball.dy / speed) * ball.maxSpeed;
    }

    // Score and reset
    if (ball.x - ball.size < 0) {
        computerScore++;
        document.getElementById('computerScore').textContent = computerScore;
        resetBall();
    } else if (ball.x + ball.size > canvas.width) {
        playerScore++;
        document.getElementById('playerScore').textContent = playerScore;
        resetBall();
    }
}

// Check collision with paddle
function checkPaddleCollision(paddle) {
    return (
        ball.x - ball.size < paddle.x + paddle.width &&
        ball.x + ball.size > paddle.x &&
        ball.y - ball.size < paddle.y + paddle.height &&
        ball.y + ball.size > paddle.y
    );
}

// Reset ball to center
function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = ballSpeed * (Math.random() > 0.5 ? 1 : -1);
    ball.dy = ballSpeed * (Math.random() * 2 - 1);
    gameRunning = false;
}

// Draw functions
function drawPaddle(paddle) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
}

function drawBall() {
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.size, 0, Math.PI * 2);
    ctx.fill();
}

function drawCenterLine() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawGameStatus() {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = '20px Arial';
    ctx.textAlign = 'center';
    if (!gameRunning) {
        ctx.fillText('按 SPACE 开始游戏', canvas.width / 2, 30);
    }
}

// Main game loop
function gameLoop() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw elements
    drawCenterLine();
    drawPaddle(player);
    drawPaddle(computer);
    drawBall();
    drawGameStatus();

    // Update game state
    if (gameRunning) {
        updatePlayer();
        updateComputer();
        updateBall();
    } else {
        updatePlayer(); // Still allow paddle movement when paused
    }

    requestAnimationFrame(gameLoop);
}

// Start the game loop
gameLoop();
