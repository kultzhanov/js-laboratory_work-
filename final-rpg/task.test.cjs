const {
  Weapon, Arm, Bow, Sword, Knife, Staff, LongBow, Axe, StormStaff,
  Player, Warrior, Archer, Mage, Dwarf, Crossbowman, Demiurge, play,
} = require('./task.cjs');

afterEach(() => jest.restoreAllMocks());

test('weapon damage drops below 30% durability and falls to zero when broken', () => {
  const weapon = new Weapon('Тренировочный меч', 20, 100, 1);
  weapon.takeDamage(70);
  expect(weapon.getDamage()).toBe(20);
  weapon.takeDamage(1);
  expect(weapon.getDamage()).toBe(10);
  weapon.takeDamage(100);
  expect(weapon.isBroken()).toBe(true);
  expect(weapon.getDamage()).toBe(0);

  const arm = new Arm();
  arm.takeDamage(100);
  expect(arm.durability).toBe(Infinity);
  expect(arm.getDamage()).toBe(1);
});

test.each([
  [Bow, 10, 200, 3],
  [Sword, 25, 500, 1],
  [Knife, 5, 300, 1],
  [Staff, 8, 300, 2],
  [LongBow, 15, 200, 4],
  [Axe, 27, 800, 1],
  [StormStaff, 10, 300, 3],
])('%p keeps the specified weapon stats', (WeaponClass, attack, durability, range) => {
  expect(new WeaponClass()).toMatchObject({ attack, durability, range, initDurability: durability });
});

test('basic attacks respect range and health cannot fall below zero', () => {
  jest.spyOn(Math, 'random').mockReturnValue(0.4);
  const player = new Player(10, 'Игрок');
  expect(player.getLuck()).toBe(0.5);
  expect(player.getDamage(1)).toBe(5.5);
  expect(player.getDamage(2)).toBe(0);
  player.takeDamage(120);
  expect(player.isDead()).toBe(true);
});

test('archers deal more damage within their range at the far end', () => {
  const archer = new Archer(0, 'Лучник');
  jest.spyOn(archer, 'getLuck').mockReturnValue(1);
  expect(archer.getDamage(1)).toBe(5);
  expect(archer.getDamage(3)).toBe(15);
  expect(archer.getDamage(4)).toBe(0);
});

test('warrior can spend mana instead of life below half health', () => {
  const warrior = new Warrior(0, 'Воин');
  jest.spyOn(warrior, 'getLuck').mockReturnValue(0.9);
  warrior.takeDamage(80);
  warrior.takeDamage(5);
  expect(warrior).toMatchObject({ life: 40, magic: 15 });
  warrior.takeDamage(15);
  warrior.takeDamage(5);
  expect(warrior).toMatchObject({ life: 35, magic: 0 });
});

test('mage shields damage using mana and dwarf halves every sixth lucky hit', () => {
  const mage = new Mage(0, 'Маг');
  mage.takeDamage(50);
  expect(mage).toMatchObject({ life: 45, magic: 88 });
  mage.magic = 50;
  mage.takeDamage(10);
  expect(mage).toMatchObject({ life: 35, magic: 50 });

  const dwarf = new Dwarf(0, 'Гном');
  jest.spyOn(dwarf, 'getLuck').mockReturnValue(0.7);
  for (let i = 0; i < 6; i++) {
    dwarf.takeDamage(10);
  }
  expect(dwarf.life).toBe(75);
});

test('upgraded combatants use their stats and demiurge bonus depends on mana', () => {
  const crossbowman = new Crossbowman(0, 'Арбалетчик');
  expect(crossbowman).toMatchObject({ life: 85, magic: 35, attack: 8, agility: 20, luck: 15 });
  expect(crossbowman.weapon).toBeInstanceOf(LongBow);

  const demiurge = new Demiurge(0, 'Демиург');
  jest.spyOn(demiurge, 'getLuck').mockReturnValue(0.75);
  expect(demiurge.getDamage(2)).toBe(9);
  demiurge.magic = 0;
  expect(demiurge.getDamage(2)).toBe(6);
});

test('movement is limited by speed in either direction', () => {
  const warrior = new Warrior(6, 'Воин');
  warrior.move(-5);
  expect(warrior.position).toBe(4);
  warrior.move(5);
  warrior.moveRight(1);
  expect(warrior.position).toBe(7);
});

test('blocking and dodging protect life and broken weapons fall back to knife and arm', () => {
  const warrior = new Warrior(0, 'Воин');
  const luck = jest.spyOn(warrior, 'getLuck').mockReturnValue(1);
  warrior.takeAttack(500);
  expect(warrior.life).toBe(120);
  expect(warrior.weapon).toBeInstanceOf(Knife);
  warrior.takeAttack(300);
  expect(warrior.weapon).toBeInstanceOf(Arm);

  jest.spyOn(warrior, 'isAttackBlocked').mockReturnValue(false);
  warrior.takeAttack(20);
  expect(warrior.life).toBe(120);
  luck.mockReturnValue(0.5);
  warrior.takeAttack(20);
  expect(warrior.life).toBe(100);
});

test('attacks out of range do nothing; contact makes the target move and doubles damage', () => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  const warrior = new Warrior(0, 'Воин');
  const enemy = new Player(2, 'Соперник');
  jest.spyOn(warrior, 'getLuck').mockReturnValue(0.5);
  jest.spyOn(enemy, 'getLuck').mockReturnValue(0.5);
  warrior.tryAttack(enemy);
  expect(enemy.life).toBe(100);
  expect(warrior.weapon.durability).toBe(500);
  warrior.moveRight(2);
  warrior.tryAttack(enemy);
  expect(enemy).toMatchObject({ life: 65, position: 3 });
});

test('fighters select the weakest living enemy and battle returns the survivor', () => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(Math, 'random').mockReturnValue(0.4);
  const warrior = new Warrior(0, 'Воин');
  const target = new Archer(2, 'Лучник');
  const other = new Player(4, 'Игрок');
  const dead = new Player(1, 'Выбывший');
  dead.takeDamage(100);

  expect(warrior.chooseEnemy([warrior, other, target, dead])).toBe(target);
  expect(play([dead])).toBeNull();
  expect(play([warrior, target, other])).toBe(warrior);
  expect(target.isDead()).toBe(true);
  expect(other.isDead()).toBe(true);
});
