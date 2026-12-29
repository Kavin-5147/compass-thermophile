// Modular level definitions for Compass Thermopile
export function createLevels() {
  return [
    {
      name: 'Chart I: Harbor of Cooling Embers',
      worldWidth: 2000,
      worldHeight: 820,
      spawn: { x: 100, y: 560 },
      platforms: [
        { x: 0, y: 640, w: 540, h: 180, type: 'normal' },
        { x: 600, y: 580, w: 260, h: 36, type: 'high_friction' },
        { x: 920, y: 520, w: 300, h: 36, type: 'zero_friction' },
        { x: 1280, y: 580, w: 720, h: 240, type: 'normal' },
        { x: 1380, y: 450, w: 200, h: 28, type: 'high_friction' },
        { x: 1620, y: 360, w: 220, h: 28, type: 'normal' },
        // Ceiling wall above door
        { x: 1520, y: 0, w: 40, h: 420, type: 'normal' }
      ],
      embers: [
        { x: 300, y: 590, value: 25 },
        { x: 470, y: 590, value: 25 },
        { x: 730, y: 530, value: 25 },
        { x: 1060, y: 470, value: 25 },
        { x: 1460, y: 400, value: 25 }
      ],
      thermopiles: [
        { id: 'tp1', x: 1440, y: 516, cost: 50, targetDoor: 'door1' }
      ],
      doors: [
        { id: 'door1', x: 1520, y: 420, w: 40, h: 160 }
      ],
      storms: [
        { x: 960, y: 320, w: 160, h: 200, forceX: -140, damage: 12, cycle: 4.5, phase: 0 }
      ],
      exit: { x: 1840, y: 490 }
    }
  ];
}
