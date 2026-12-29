// Entry point for Compass Thermopile
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

function drawInitialFrame() {
  ctx.fillStyle = '#0b2233';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#e8d8b7';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Compass Thermopile', canvas.width / 2, canvas.height / 2);
}

drawInitialFrame();
