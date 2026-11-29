class Weapon {
  constructor(name, attack, durability, range) {
    this.name = name;
    this.attack = attack;
    this.durability = durability;
    this.initDurability = durability;
    this.range = range;
  }

  takeDamage(damage) {
    this.durability = Math.max(0, this.durability - damage);
  }

  getDamage() {
    if (this.isBroken()) {
      return 0;
    }
    return this.durability >= this.initDurability * 0.3 ? this.attack : this.attack / 2;
  }

  isBroken() {
    return this.durability === 0;
  }
}

class Arm extends Weapon {
  constructor() {
    super('Рука', 1, Infinity, 1);
  }
}

class Bow extends Weapon {
  constructor() {
    super('Лук', 10, 200, 3);
  }
}

class Sword extends Weapon {
  constructor() {
    super('Меч', 25, 500, 1);
  }
}

class Knife extends Weapon {
  constructor() {
    super('Нож', 5, 300, 1);
  }
}

class Staff extends Weapon {
  constructor() {
    super('Посох', 8, 300, 2);
  }
}

class LongBow extends Bow {
  name = 'Длинный лук';
  attack = 15;
  range = 4;
}

class Axe extends Sword {
  name = 'Секира';
  attack = 27;
  durability = 800;
  initDurability = 800;
}

class StormStaff extends Staff {
  name = 'Посох Бури';
  attack = 10;
  range = 3;
}

class Player {
  constructor(position, name) {
    this.position = position;
    this.name = name;
    this.life = 100;
    this.maxLife = 100;
    this.magic = 20;
    this.maxMagic = 20;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;
    this.description = 'Игрок';
    this.weapon = new Arm();
  }

  getLuck() {
    return (Math.random() * 100 + this.luck) / 100;
  }

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }
    return (this.attack + this.weapon.getDamage()) * this.getLuck() / Math.max(1, distance);
  }

  takeDamage(damage) {
    this.life = Math.max(0, this.life - damage);
  }

  isDead() {
    return this.life === 0;
  }

  moveLeft(distance) {
    this.position -= Math.min(Math.abs(distance), this.speed);
  }

  moveRight(distance) {
    this.position += Math.min(Math.abs(distance), this.speed);
  }

  move(distance) {
    if (distance < 0) {
      this.moveLeft(distance);
    } else {
      this.moveRight(distance);
    }
  }

  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }

  takeAttack(damage) {
    if (this.isAttackBlocked()) {
      this.weapon.takeDamage(damage);
      this.checkWeapon();
    } else if (!this.dodged()) {
      this.takeDamage(damage);
    }
  }

  checkWeapon() {
    if (this.weapon.isBroken()) {
      this.weapon = this.weapon instanceof Knife ? new Arm() : new Knife();
    }
  }

  tryAttack(enemy) {
    const distance = Math.abs(this.position - enemy.position);
    if (distance > this.weapon.range) {
      return;
    }

    this.weapon.takeDamage(10 * this.getLuck());
    const damage = this.getDamage(distance || 1);
    if (distance === 0) {
      enemy.moveRight(1);
    }
    enemy.takeAttack(distance === 0 ? damage * 2 : damage);
    this.checkWeapon();
    console.log(`${this.name} атакует ${enemy.name}. Здоровье цели: ${enemy.life.toFixed(1)}`);
  }

  chooseEnemy(players) {
    let enemy = null;
    for (const player of players) {
      if (player !== this && !player.isDead() && (!enemy || player.life < enemy.life)) {
        enemy = player;
      }
    }
    return enemy;
  }

  moveToEnemy(enemy) {
    this.move(enemy.position - this.position);
  }

  turn(players) {
    const enemy = this.chooseEnemy(players);
    if (enemy) {
      this.moveToEnemy(enemy);
      this.tryAttack(enemy);
    }
  }
}

class Warrior extends Player {
  life = 120;
  maxLife = 120;
  speed = 2;
  description = 'Воин';
  weapon = new Sword();

  takeDamage(damage) {
    if (this.life < this.maxLife / 2 && this.magic > 0 && this.getLuck() > 0.8) {
      this.magic = Math.max(0, this.magic - damage);
      return;
    }
    super.takeDamage(damage);
  }
}

class Archer extends Player {
  life = 80;
  maxLife = 80;
  magic = 35;
  maxMagic = 35;
  attack = 5;
  agility = 10;
  description = 'Лучник';
  weapon = new Bow();

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }
    return (this.attack + this.weapon.getDamage()) * this.getLuck() * distance / this.weapon.range;
  }
}

class Mage extends Player {
  life = 70;
  maxLife = 70;
  magic = 100;
  maxMagic = 100;
  attack = 5;
  agility = 8;
  description = 'Маг';
  weapon = new Staff();

  takeDamage(damage) {
    if (this.magic > this.maxMagic / 2) {
      this.magic = Math.max(0, this.magic - 12);
      super.takeDamage(damage / 2);
    } else {
      super.takeDamage(damage);
    }
  }
}

class Dwarf extends Warrior {
  life = 130;
  maxLife = 130;
  attack = 15;
  luck = 20;
  description = 'Гном';
  weapon = new Axe();
  receivedHits = 0;

  takeDamage(damage) {
    this.receivedHits++;
    if (this.receivedHits % 6 === 0 && this.getLuck() > 0.5) {
      damage /= 2;
    }
    super.takeDamage(damage);
  }
}

class Crossbowman extends Archer {
  life = 85;
  maxLife = 85;
  attack = 8;
  agility = 20;
  luck = 15;
  description = 'Арбалетчик';
  weapon = new LongBow();
}

class Demiurge extends Mage {
  life = 80;
  maxLife = 80;
  magic = 120;
  maxMagic = 120;
  attack = 6;
  luck = 12;
  description = 'Демиург';
  weapon = new StormStaff();

  getDamage(distance) {
    const damage = super.getDamage(distance);
    return this.magic > 0 && this.getLuck() > 0.6 ? damage * 1.5 : damage;
  }
}

function play(players) {
  let activePlayers = players.filter(player => !player.isDead());
  while (activePlayers.length > 1) {
    for (const player of activePlayers) {
      if (!player.isDead()) {
        player.turn(activePlayers);
      }
    }
    activePlayers = activePlayers.filter(player => !player.isDead());
  }
  return activePlayers[0] ?? null;
}

module.exports = {
  Weapon, Arm, Bow, Sword, Knife, Staff, LongBow, Axe, StormStaff,
  Player, Warrior, Archer, Mage, Dwarf, Crossbowman, Demiurge, play,
};

if (require.main === module) {
  const fighters = [
    new Dwarf(-3, 'Гром'),
    new Crossbowman(0, 'Руна'),
    new Demiurge(4, 'Искра'),
  ];
  console.log(`Победитель: ${play(fighters).name}`);
}
