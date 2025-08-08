const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

// Game constants
const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 90;
const BALL_RADIUS = 10;
const PLAYER_X = 20;
const AI_X = canvas.width - PLAYER_X - PADDLE_WIDTH;
const PADDLE_COLOR = '#0ff';
const BALL_COLOR = '#fff';
const NET_COLOR = '#0ff4';
const FPS = 60;

// Paddle objects
const player = {
  x: PLAYER_X,
  y: canvas.height / 2 - PADDLE_HEIGHT / 2,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT,
  color: PADDLE_COLOR,
  score: 0
};

const ai = {
  x: AI_X,
  y: canvas.height / 2 - PADDLE_HEIGHT / 2,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT,
  color: PADDLE_COLOR,
  score: 0,
  speed: 4
};

// Ball object
const ball = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  radius: BALL_RADIUS,
  speed: 6,
  velocityX: 6,
  velocityY: 6,
  color: BALL_COLOR
};

// Draw the net
function drawNet() {
  for (let i = 0; i < canvas.height; i += 30) {
    ctx.fillStyle = NET_COLOR;
    ctx.fillRect(canvas.width / 2 - 1, i, 2, 16);
  }
}

// Draw paddles, ball, and scores
function drawRect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function drawCircle(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2, false);
  ctx.closePath();
  ctx.fill();
}

function drawText(text, x, y, color) {
  ctx.fillStyle = color;
  ctx.font = "40px Arial";
  ctx.fillText(text, x, y);
}

// Reset ball to center
function resetBall() {
  ball.x = canvas.width / 2;
  ball.y = canvas.height / 2;
  // Reverse ball direction for next serve
  ball.velocityX = -ball.velocityX;
  ball.velocityY = (Math.random() > 0.5 ? 1 : -1) * (4 + Math.random() * 4);
  ball.speed = 6;
}

// Collision detection
function collision(b, p) {
  return (
    b.x - b.radius < p.x + p.width &&
    b.x + b.radius > p.x &&
    b.y - b.radius < p.y + p.height &&
    b.y + b.radius > p.y
  );
}

// Update game objects
function update() {
  // Move ball
  ball.x += ball.velocityX;
  ball.y += ball.velocityY;

  // Top and bottom wall collision
  if (ball.y - ball.radius < 0 || ball.y + ball.radius > canvas.height) {
    ball.velocityY = -ball.velocityY;
  }

  // Left paddle collision
  if (collision(ball, player)) {
    let collidePoint = (ball.y - (player.y + player.height / 2));
    collidePoint = collidePoint / (player.height / 2);
    let angleRad = collidePoint * (Math.PI / 4); // max bounce angle
    let direction = 1;
    ball.velocityX = direction * ball.speed * Math.cos(angleRad);
    ball.velocityY = ball.speed * Math.sin(angleRad);
    ball.speed += 0.3;
  }

  // Right paddle (AI) collision
  if (collision(ball, ai)) {
    let collidePoint = (ball.y - (ai.y + ai.height / 2));
    collidePoint = collidePoint / (ai.height / 2);
    let angleRad = collidePoint * (Math.PI / 4);
    let direction = -1;
    ball.velocityX = direction * ball.speed * Math.cos(angleRad);
    ball.velocityY = ball.speed * Math.sin(angleRad);
    ball.speed += 0.3;
  }

  // Left or right wall (score)
  if (ball.x - ball.radius < 0) {
    ai.score++;
    resetBall();
  } else if (ball.x + ball.radius > canvas.width) {
    player.score++;
    resetBall();
  }

  // AI paddle movement (simple tracking)
  let aiCenter = ai.y + ai.height / 2;
  if (ball.y < aiCenter - 20) {
    ai.y -= ai.speed;
  } else if (ball.y > aiCenter + 20) {
    ai.y += ai.speed;
  }
  // Clamp AI paddle within canvas
  ai.y = Math.max(0, Math.min(canvas.height - ai.height, ai.y));
}

// Render all game objects
function render() {
  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawNet();

  // Draw scores
  drawText(player.score, canvas.width / 4, 60, '#fff');
  drawText(ai.score, 3 * canvas.width / 4, 60, '#fff');

  // Draw paddles and ball
  drawRect(player.x, player.y, player.width, player.height, player.color);
  drawRect(ai.x, ai.y, ai.width, ai.height, ai.color);
  drawCircle(ball.x, ball.y, ball.radius, ball.color);
}

// Mouse control for player paddle
canvas.addEventListener('mousemove', evt => {
  const rect = canvas.getBoundingClientRect();
  const mouseY = evt.clientY - rect.top;
  player.y = mouseY - player.height / 2;
  // Clamp within canvas
  player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));
});

// Main game loop
function game() {
  update();
  render();
}

// Run game at fixed FPS
setInterval(game, 1000 / FPS);