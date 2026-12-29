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
    },
    {
      name: 'Chart II: Azimuth Crossing',
      worldWidth: 2300,
      worldHeight: 860,
      spawn: { x: 90, y: 580 },
      platforms: [
        { x: 0, y: 660, w: 420, h: 200, type: 'normal' },
        { x: 480, y: 590, w: 320, h: 32, type: 'zero_friction' },
        { x: 860, y: 520, w: 220, h: 32, type: 'high_friction' },
        { x: 1140, y: 620, w: 340, h: 240, type: 'normal' },
        { x: 1180, y: 440, w: 200, h: 28, type: 'zero_friction' },
        { x: 1560, y: 580, w: 260, h: 32, type: 'high_friction' },
        { x: 1880, y: 520, w: 420, h: 340, type: 'normal' },
        { x: 1480, y: 0, w: 40, h: 460, type: 'normal' },
        { x: 1960, y: 0, w: 40, h: 360, type: 'normal' }
      ],
      embers: [
        { x: 260, y: 610, value: 25 },
        { x: 640, y: 540, value: 25 },
        { x: 970, y: 470, value: 25 },
        { x: 1280, y: 390, value: 25 },
        { x: 1680, y: 530, value: 25 },
        { x: 1790, y: 530, value: 25 }
      ],
      thermopiles: [
        { id: 'tp2a', x: 1360, y: 556, cost: 50, targetDoor: 'door2a' },
        { id: 'tp2b', x: 1860, y: 456, cost: 50, targetDoor: 'door2b' }
      ],
      doors: [
        { id: 'door2a', x: 1480, y: 460, w: 40, h: 160 },
        { id: 'door2b', x: 1960, y: 360, w: 40, h: 160 }
      ],
      storms: [
        { x: 520, y: 360, w: 220, h: 230, forceX: -190, damage: 15, cycle: 4.0, phase: 0 },
        { x: 1560, y: 340, w: 200, h: 240, forceX: 190, damage: 15, cycle: 4.2, phase: 1.5 }
      ],
      exit: { x: 2150, y: 430 }
    },
    {
      name: 'Chart III: Declination Spire',
      worldWidth: 2550,
      worldHeight: 900,
      spawn: { x: 80, y: 620 },
      platforms: [
        { x: 0, y: 700, w: 380, h: 200, type: 'high_friction' },
        { x: 430, y: 630, w: 260, h: 30, type: 'zero_friction' },
        { x: 740, y: 550, w: 240, h: 30, type: 'high_friction' },
        { x: 1030, y: 480, w: 260, h: 30, type: 'zero_friction' },
        { x: 1340, y: 560, w: 340, h: 340, type: 'normal' },
        { x: 1360, y: 380, w: 180, h: 28, type: 'high_friction' },
        { x: 1730, y: 480, w: 280, h: 30, type: 'zero_friction' },
        { x: 2060, y: 420, w: 490, h: 480, type: 'normal' },
        { x: 1620, y: 0, w: 40, h: 400, type: 'normal' },
        { x: 2160, y: 0, w: 40, h: 260, type: 'normal' }
      ],
      embers: [
        { x: 220, y: 650, value: 25 },
        { x: 560, y: 580, value: 25 },
        { x: 860, y: 500, value: 25 },
        { x: 1160, y: 430, value: 25 },
        { x: 1450, y: 330, value: 25 },
        { x: 1870, y: 430, value: 25 },
        { x: 2080, y: 370, value: 25 }
      ],
      thermopiles: [
        { id: 'tp3a', x: 1500, y: 496, cost: 50, targetDoor: 'door3a' },
        { id: 'tp3b', x: 2080, y: 356, cost: 75, targetDoor: 'door3b' }
      ],
      doors: [
        { id: 'door3a', x: 1620, y: 400, w: 40, h: 160 },
        { id: 'door3b', x: 2160, y: 260, w: 40, h: 160 }
      ],
      storms: [
        { x: 460, y: 400, w: 180, h: 230, forceX: -220, damage: 18, cycle: 3.8, phase: 0 },
        { x: 1060, y: 250, w: 190, h: 230, forceX: -220, damage: 18, cycle: 3.6, phase: 1.2 },
        { x: 1760, y: 250, w: 200, h: 230, forceX: 220, damage: 18, cycle: 3.8, phase: 0.7 }
      ],
      exit: { x: 2390, y: 330 }
    }
  ];
}
