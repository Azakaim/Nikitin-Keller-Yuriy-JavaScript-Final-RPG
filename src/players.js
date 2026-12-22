const {
  Arm,
  Bow,
  Sword,
  Knife,
  Staff,
  LongBow,
  Axe,
  StormStaff
} = require('./weapons');

class Player {
  constructor(position, name) {
    this.life = 100;
    this.magic = 20;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;

    this.description = 'Игрок';
    this.weapon = new Arm();
    this.position = position;
    this.name = name;
    this.initLife = this.life;
    this.initMagic = this.magic;
  }

  getLuck() {
    return (Math.random() * 100 + this.luck) / 100;
  }

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }

    const weaponDamage = this.weapon.getDamage();
    return (this.attack + weaponDamage) * this.getLuck() / Math.max(1, distance);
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
      this.moveLeft(-distance);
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
      console.log(`${this.name} блокирует удар оружием.`);
      this.checkWeapon();
      return;
    }

    if (this.dodged()) {
      console.log(`${this.name} уклоняется.`);
      return;
    }

    this.takeDamage(damage);
    console.log(`${this.name}: здоровье ${this.life.toFixed(2)}.`);
  }

  checkWeapon() {
    if (!this.weapon.isBroken()) {
      return;
    }

    if (this.weapon instanceof Knife) {
      this.weapon = new Arm();
    } else {
      this.weapon = new Knife();
    }

    console.log(`${this.name} меняет оружие на ${this.weapon.name}.`);
  }

  tryAttack(enemy) {
    if (this.isDead() || enemy.isDead()) {
      return false;
    }

    this.checkWeapon();
    const distance = Math.max(1, Math.abs(this.position - enemy.position));

    if (distance > this.weapon.range) {
      return false;
    }

    this.weapon.takeDamage(10 * this.getLuck());
    let damage = this.getDamage(distance);

    // В одной позиции считаем расстояние равным 1 и наносим один двойной удар.
    if (this.position === enemy.position) {
      damage *= 2;
      enemy.position += 1;
    }

    console.log(`${this.name} атакует ${enemy.name}: урон ${damage.toFixed(2)}.`);
    enemy.takeAttack(damage);
    this.checkWeapon();
    return true;
  }

  chooseEnemy(players) {
    let enemy = null;

    for (const player of players) {
      if (player === this || player.isDead()) {
        continue;
      }

      if (enemy === null || player.life < enemy.life) {
        enemy = player;
      }
    }

    return enemy;
  }

  moveToEnemy(enemy) {
    this.move(enemy.position - this.position);
  }

  turn(players) {
    if (this.isDead()) {
      return;
    }

    const enemy = this.chooseEnemy(players);

    if (enemy === null) {
      return;
    }

    this.moveToEnemy(enemy);
    this.tryAttack(enemy);
  }
}

class Warrior extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 120;
    this.speed = 2;
    this.weapon = new Sword();
    this.description = 'Воин';
    this.initLife = this.life;
  }

  takeDamage(damage) {
    if (this.life < this.initLife / 2 && this.magic > 0 && this.getLuck() > 0.8) {
      const absorbedDamage = Math.min(this.magic, damage);
      this.magic -= absorbedDamage;
      super.takeDamage(damage - absorbedDamage);
      return;
    }

    super.takeDamage(damage);
  }
}

class Archer extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 35;
    this.attack = 5;
    this.agility = 10;

    this.description = 'Лучник';
    this.weapon = new Bow();
    this.initLife = this.life;
    this.initMagic = this.magic;
  }

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }

    const weaponDamage = this.weapon.getDamage();
    return (this.attack + weaponDamage) * this.getLuck()
      * Math.max(1, distance) / this.weapon.range;
  }
}

class Mage extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 70;
    this.magic = 100;
    this.attack = 5;
    this.agility = 8;

    this.description = 'Маг';
    this.weapon = new Staff();
    this.initLife = this.life;
    this.initMagic = this.magic;
  }

  takeDamage(damage) {
    if (this.magic > this.initMagic / 2) {
      damage /= 2;
      this.magic = Math.max(0, this.magic - 12);
    }

    super.takeDamage(damage);
  }
}

class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name);
    this.life = 130;
    this.attack = 15;
    this.luck = 20;

    this.description = 'Гном';
    this.weapon = new Axe();
    this.initLife = this.life;
    this.hits = 0;
  }

  takeDamage(damage) {
    this.hits += 1;

    if (this.hits % 6 === 0 && this.getLuck() > 0.5) {
      damage /= 2;
    }

    super.takeDamage(damage);
  }
}

class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name);
    this.life = 85;
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.description = 'Арбалетчик';
    this.weapon = new LongBow();
    this.initLife = this.life;
  }
}

class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 120;
    this.attack = 6;
    this.luck = 12;

    this.description = 'Демиург';
    this.weapon = new StormStaff();
    this.initLife = this.life;
    this.initMagic = this.magic;
  }

  getDamage(distance) {
    const damage = super.getDamage(distance);

    if (this.magic > 0 && this.getLuck() > 0.6) {
      return damage * 1.5;
    }

    return damage;
  }
}

module.exports = {
  Player,
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge
};
