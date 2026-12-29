import { Game } from './game.js';
import { UIController } from './ui.js';

const canvas = document.getElementById('game-canvas');
const game = new Game(canvas);
new UIController(game);
game.start();
