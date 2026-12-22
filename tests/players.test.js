const {
  Arm,
  Sword,
  Bow,
  Staff,
  Knife,
  Axe,
  LongBow,
  StormStaff
} = require('../src/weapons');
const {
  Player,
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge
} = require('../src/players');

beforeEach(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

test.each([
  [Player, 100, 20, 1, 10, 5, 10, 'Игрок', Arm],
  [Warrior, 120, 20, 2, 10, 5, 10, 'Воин', Sword],
  [Archer, 80, 35, 1, 5, 10, 10, 'Лучник', Bow],
  [Mage, 70, 100, 1, 5, 8, 10, 'Маг', Staff],
  [Dwarf, 130, 20, 2, 15, 5, 20, 'Гном', Axe],
  [Crossbowman, 85, 35, 1, 8, 20, 15, 'Арбалетчик', LongBow],
  [Demiurge, 80, 120, 1, 6, 8, 12, 'Демиург', StormStaff]
])('%p соответствует таблице персонажей', (
  PlayerClass, life, magic, speed, attack, agility, luck, description, WeaponClass
) => {
  const player = new PlayerClass(7, 'Персонаж');
  expect(player).toBeInstanceOf(Player);
  expect(player.life).toBe(life);
  expect(player.magic).toBe(magic);
  expect(player.speed).toBe(speed);
  expect(player.attack).toBe(attack);
  expect(player.agility).toBe(agility);
  expect(player.luck).toBe(luck);
  expect(player.description).toBe(description);
  expect(player.weapon).toBeInstanceOf(WeaponClass);
  expect(player.position).toBe(7);
  expect(player.name).toBe('Персонаж');
});

test('улучшенные игроки наследуются от своих базовых классов', () => {
  expect(new Dwarf(0, 'Гном')).toBeInstanceOf(Warrior);
  expect(new Crossbowman(0, 'Арбалетчик')).toBeInstanceOf(Archer);
  expect(new Demiurge(0, 'Демиург')).toBeInstanceOf(Mage);
});

test('getLuck использует случайное число и характеристику luck', () => {
  jest.spyOn(Math, 'random').mockReturnValue(0.5);
  const player = new Player(0, 'Игрок');
  expect(player.getLuck()).toBeCloseTo(0.6);
});

test('обычный урон зависит от атаки и оружия, вне дальности равен нулю', () => {
  const player = new Warrior(0, 'Воин');
  jest.spyOn(player, 'getLuck').mockReturnValue(0.5);
  expect(player.getDamage(1)).toBeCloseTo(17.5);
  expect(player.getDamage(2)).toBe(0);
});

test('лучник использует свою формулу урона', () => {
  const player = new Archer(0, 'Лучник');
  jest.spyOn(player, 'getLuck').mockReturnValue(0.6);
  expect(player.getDamage(3)).toBeCloseTo(9);
  expect(player.getDamage(4)).toBe(0);
});

test('здоровье не становится отрицательным', () => {
  const player = new Player(0, 'Игрок');
  player.takeDamage(20);
  expect(player.life).toBe(80);
  expect(player.isDead()).toBe(false);
  player.takeDamage(100);
  expect(player.life).toBe(0);
  expect(player.isDead()).toBe(true);
});

test('движение ограничено скоростью и работает в обе стороны', () => {
  const player = new Warrior(6, 'Воин');
  player.moveLeft(5);
  expect(player.position).toBe(4);
  player.moveRight(2);
  expect(player.position).toBe(6);
  player.moveRight(1);
  expect(player.position).toBe(7);
  player.move(-5);
  expect(player.position).toBe(5);
  player.move(1);
  expect(player.position).toBe(6);
});

test('воин при низком здоровье и удаче расходует ману', () => {
  const player = new Warrior(0, 'Воин');
  player.life = 50;
  jest.spyOn(player, 'getLuck').mockReturnValue(0.9);
  player.takeDamage(5);
  expect(player.life).toBe(50);
  expect(player.magic).toBe(15);
});

test('ровно половина здоровья еще не включает способность воина', () => {
  const player = new Warrior(0, 'Воин');
  player.life = 60;
  jest.spyOn(player, 'getLuck').mockReturnValue(0.9);
  player.takeDamage(10);
  expect(player.life).toBe(50);
  expect(player.magic).toBe(20);
});

test('при защите воин тратит ману до нуля, следующий удар получает здоровье', () => {
  const player = new Warrior(0, 'Воин');
  player.life = 40;
  player.magic = 5;
  jest.spyOn(player, 'getLuck').mockReturnValue(0.9);
  player.takeDamage(20);
  expect(player.life).toBe(40);
  expect(player.magic).toBe(0);
  player.takeDamage(10);
  expect(player.life).toBe(30);
});

test('при удаче ровно 0.8 мана воина не поглощает удар', () => {
  const player = new Warrior(0, 'Воин');
  player.life = 50;
  jest.spyOn(player, 'getLuck').mockReturnValue(0.8);
  player.takeDamage(10);
  expect(player.life).toBe(40);
  expect(player.magic).toBe(20);
});

test('маг повторяет последовательность из примера задания', () => {
  const player = new Mage(0, 'Маг');
  const hits = [50, 20, 10, 20, 20, 10];
  const states = [];

  for (const damage of hits) {
    player.takeDamage(damage);
    states.push([player.life, player.magic]);
  }

  expect(states).toEqual([
    [45, 88],
    [35, 76],
    [30, 64],
    [20, 52],
    [10, 40],
    [0, 40]
  ]);
});

test('при половине маны маг принимает полный урон', () => {
  const player = new Mage(0, 'Маг');
  player.magic = 50;
  player.takeDamage(20);
  expect(player.life).toBe(50);
  expect(player.magic).toBe(50);
});

test('гном уменьшает каждый шестой полученный удар при удаче выше 0.5', () => {
  const player = new Dwarf(0, 'Гном');
  jest.spyOn(player, 'getLuck').mockReturnValue(0.6);

  for (let i = 0; i < 6; i += 1) {
    player.takeDamage(10);
  }

  expect(player.life).toBe(75);
  expect(player.hits).toBe(6);
});

test('при удаче 0.5 шестой удар гнома остается полным', () => {
  const player = new Dwarf(0, 'Гном');
  jest.spyOn(player, 'getLuck').mockReturnValue(0.5);

  for (let i = 0; i < 6; i += 1) {
    player.takeDamage(10);
  }

  expect(player.life).toBe(70);
});

test('арбалетчик наследует формулу лучника', () => {
  const player = new Crossbowman(0, 'Арбалетчик');
  jest.spyOn(player, 'getLuck').mockReturnValue(0.5);
  expect(player.getDamage(4)).toBeCloseTo(11.5);
});

test('демиург усиливает урон при наличии маны и удаче', () => {
  const player = new Demiurge(0, 'Демиург');
  jest.spyOn(player, 'getLuck').mockReturnValue(0.7);
  expect(player.getDamage(1)).toBeCloseTo(16.8);
  player.magic = 0;
  expect(player.getDamage(1)).toBeCloseTo(11.2);
});

test('при удаче 0.6 дополнительного усиления демиурга нет', () => {
  const player = new Demiurge(0, 'Демиург');
  jest.spyOn(player, 'getLuck').mockReturnValue(0.6);
  expect(player.getDamage(1)).toBeCloseTo(9.6);
});

test('порог защитной маны демиурга считается от его начальных 120', () => {
  const player = new Demiurge(0, 'Демиург');
  player.magic = 60;
  player.takeDamage(20);
  expect(player.life).toBe(60);
  expect(player.magic).toBe(60);
});

test('блок и уклонение требуют строго большего значения удачи', () => {
  const player = new Player(0, 'Игрок');
  const luck = jest.spyOn(player, 'getLuck').mockReturnValue(0.9);
  expect(player.isAttackBlocked()).toBe(false);
  luck.mockReturnValue(0.91);
  expect(player.isAttackBlocked()).toBe(true);
  luck.mockReturnValue(0.92);
  expect(player.dodged()).toBe(false);
  luck.mockReturnValue(0.93);
  expect(player.dodged()).toBe(true);
});

test('при блоке повреждается оружие, уклонение уже не проверяется', () => {
  const player = new Warrior(0, 'Воин');
  jest.spyOn(player, 'isAttackBlocked').mockReturnValue(true);
  const dodge = jest.spyOn(player, 'dodged');
  player.takeAttack(50);
  expect(player.weapon.durability).toBe(450);
  expect(player.life).toBe(120);
  expect(dodge).not.toHaveBeenCalled();
});

test('при уклонении не повреждаются ни здоровье, ни оружие', () => {
  const player = new Warrior(0, 'Воин');
  jest.spyOn(player, 'isAttackBlocked').mockReturnValue(false);
  jest.spyOn(player, 'dodged').mockReturnValue(true);
  player.takeAttack(50);
  expect(player.weapon.durability).toBe(500);
  expect(player.life).toBe(120);
});

test('без блока и уклонения персонаж получает урон', () => {
  const player = new Player(0, 'Игрок');
  jest.spyOn(player, 'isAttackBlocked').mockReturnValue(false);
  jest.spyOn(player, 'dodged').mockReturnValue(false);
  player.takeAttack(20);
  expect(player.life).toBe(80);
});

test.each([Warrior, Archer, Mage, Dwarf, Crossbowman, Demiurge])(
  '%p меняет сломанное основное оружие на нож, затем на руку', PlayerClass => {
    const player = new PlayerClass(0, 'Персонаж');
    player.weapon.takeDamage(10000);
    player.checkWeapon();
    expect(player.weapon).toBeInstanceOf(Knife);
    player.weapon.takeDamage(10000);
    player.checkWeapon();
    expect(player.weapon).toBeInstanceOf(Arm);
    player.checkWeapon();
    expect(player.weapon.durability).toBe(Infinity);
  }
);

test('оружие, сломанное при блоке, сразу заменяется', () => {
  const player = new Warrior(0, 'Воин');
  const sword = player.weapon;
  sword.durability = 5;
  jest.spyOn(player, 'isAttackBlocked').mockReturnValue(true);
  player.takeAttack(10);
  expect(sword.durability).toBe(0);
  expect(player.weapon).toBeInstanceOf(Knife);
  expect(player.life).toBe(120);
});

test('атака вне дальности не изнашивает оружие и не ранит врага', () => {
  const player = new Warrior(0, 'Воин');
  const enemy = new Player(3, 'Враг');
  expect(player.tryAttack(enemy)).toBe(false);
  expect(player.weapon.durability).toBe(500);
  expect(enemy.life).toBe(100);
});

test('обычная атака наносит рассчитанный урон и изнашивает оружие', () => {
  const player = new Warrior(0, 'Воин');
  const enemy = new Player(1, 'Враг');
  jest.spyOn(player, 'getLuck').mockReturnValue(0.5);
  jest.spyOn(enemy, 'isAttackBlocked').mockReturnValue(false);
  jest.spyOn(enemy, 'dodged').mockReturnValue(false);
  expect(player.tryAttack(enemy)).toBe(true);
  expect(enemy.life).toBeCloseTo(82.5);
  expect(player.weapon.durability).toBe(495);
});

test('в одной позиции наносится ровно один двойной удар и есть отскок', () => {
  const player = new Warrior(0, 'Воин');
  const enemy = new Player(0, 'Враг');
  jest.spyOn(player, 'getLuck').mockReturnValue(0.5);
  jest.spyOn(enemy, 'isAttackBlocked').mockReturnValue(false);
  jest.spyOn(enemy, 'dodged').mockReturnValue(false);
  const attack = jest.spyOn(enemy, 'takeAttack');
  player.tryAttack(enemy);
  expect(attack).toHaveBeenCalledTimes(1);
  expect(attack).toHaveBeenCalledWith(35);
  expect(enemy.life).toBe(65);
  expect(enemy.position).toBe(1);
});

test('мертвый игрок не атакует, мертвого противника тоже нельзя атаковать', () => {
  const player = new Player(0, 'Игрок');
  const enemy = new Player(1, 'Враг');
  player.life = 0;
  expect(player.tryAttack(enemy)).toBe(false);
  player.life = 100;
  enemy.life = 0;
  expect(player.tryAttack(enemy)).toBe(false);
});

test('в начале атаки уже сломанное оружие заменяется', () => {
  const player = new Warrior(0, 'Воин');
  const enemy = new Player(1, 'Враг');
  player.weapon.durability = 0;
  jest.spyOn(player, 'getLuck').mockReturnValue(0.5);
  jest.spyOn(enemy, 'isAttackBlocked').mockReturnValue(false);
  jest.spyOn(enemy, 'dodged').mockReturnValue(false);
  player.tryAttack(enemy);
  expect(player.weapon).toBeInstanceOf(Knife);
  expect(enemy.life).toBeCloseTo(92.5);
});

test('выбирается живой враг с минимумом здоровья, без изменения массива', () => {
  const player = new Player(0, 'Игрок');
  const dead = new Player(1, 'Мертвый');
  const weak = new Player(2, 'Слабый');
  const strong = new Player(3, 'Сильный');
  dead.life = 0;
  weak.life = 10;
  strong.life = 20;
  const players = [player, dead, strong, weak];
  expect(player.chooseEnemy(players)).toBe(weak);
  expect(players).toEqual([player, dead, strong, weak]);
  expect(player.chooseEnemy([player, dead])).toBeNull();
});

test('движение к противнику работает вправо и влево', () => {
  const player = new Warrior(0, 'Воин');
  const enemy = new Player(5, 'Враг');
  player.moveToEnemy(enemy);
  expect(player.position).toBe(2);
  enemy.position = -5;
  player.moveToEnemy(enemy);
  expect(player.position).toBe(0);
});

test('ход выполняет выбор врага, движение и атаку именно в этом порядке', () => {
  const player = new Player(0, 'Игрок');
  const enemy = new Player(2, 'Враг');
  const actions = [];
  jest.spyOn(player, 'chooseEnemy').mockImplementation(() => {
    actions.push('choose');
    return enemy;
  });
  jest.spyOn(player, 'moveToEnemy').mockImplementation(() => {
    actions.push('move');
  });
  jest.spyOn(player, 'tryAttack').mockImplementation(() => {
    actions.push('attack');
  });
  player.turn([player, enemy]);
  expect(actions).toEqual(['choose', 'move', 'attack']);
});

test('мертвый игрок и игрок без врага пропускают ход', () => {
  const player = new Player(0, 'Игрок');
  const attack = jest.spyOn(player, 'tryAttack');
  player.turn([player]);
  expect(attack).not.toHaveBeenCalled();
  player.life = 0;
  const choose = jest.spyOn(player, 'chooseEnemy');
  player.turn([player]);
  expect(choose).not.toHaveBeenCalled();
});
