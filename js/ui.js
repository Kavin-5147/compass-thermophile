// HUD and menu screen controller
export class UIController {
  constructor(game) {
    this.game = game;
    this.hud = document.getElementById('hud');
    this.healthFill = document.getElementById('health-fill');
    this.heatFill = document.getElementById('heat-fill');
    this.scoreValue = document.getElementById('score-value');
    this.levelName = document.getElementById('level-name');
    this.levelProgress = document.getElementById('level-progress');

    this.screens = {
      menu: document.getElementById('screen-menu'),
      pause: document.getElementById('screen-pause'),
      level_complete: document.getElementById('screen-level-complete'),
      win: document.getElementById('screen-win'),
      lose: document.getElementById('screen-lose')
    };

    document.getElementById('btn-play').addEventListener('click', () => game.startGame());
    document.getElementById('btn-pause').addEventListener('click', () => game.togglePause());
    document.getElementById('btn-resume').addEventListener('click', () => game.togglePause());
    document.getElementById('btn-restart-pause').addEventListener('click', () => game.restartLevel());
    document.getElementById('btn-next').addEventListener('click', () => game.nextLevel());
    document.getElementById('btn-play-again').addEventListener('click', () => game.startGame());
    document.getElementById('btn-retry').addEventListener('click', () => game.restartLevel());
    document.getElementById('btn-restart-all').addEventListener('click', () => game.setState('menu'));

    game.onHudUpdate = (data) => this.updateHud(data);
    game.onStateChange = (state) => this.updateState(state);
    this.updateState(game.state);
  }

  updateHud(data) {
    const hpPct = Math.max(0, Math.min(100, (data.health / data.maxHealth) * 100));
    const heatPct = Math.max(0, Math.min(100, (data.heat / data.maxHeat) * 100));
    this.healthFill.style.width = `${hpPct}%`;
    this.heatFill.style.width = `${heatPct}%`;
    this.scoreValue.textContent = data.score;
    this.levelName.textContent = data.levelName;
    this.levelProgress.textContent = `Level ${data.level} / ${data.totalLevels}`;
  }

  updateState(state) {
    Object.values(this.screens).forEach((el) => el.classList.add('hidden'));
    if (state === 'playing') {
      this.hud.classList.remove('hidden');
    } else {
      this.hud.classList.toggle('hidden', state === 'menu');
      if (this.screens[state]) {
        this.screens[state].classList.remove('hidden');
      }
      if (state === 'level_complete') {
        document.getElementById('lc-score').textContent = `Score: ${this.game.score}`;
      } else if (state === 'win') {
        document.getElementById('win-score').textContent = `Final Score: ${this.game.score}`;
      } else if (state === 'lose') {
        document.getElementById('lose-score').textContent = `Score: ${this.game.score}`;
      }
    }
  }
}
