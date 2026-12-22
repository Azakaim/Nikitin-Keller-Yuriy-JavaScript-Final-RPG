const {
  Weapon,
  Arm,
  Bow,
  Sword,
  Knife,
  Staff,
  LongBow,
  Axe,
  StormStaff
} = require('../src/weapons');

test.each([
  [Arm, 'Рука', 1, Infinity, 1],
  [Bow, 'Лук', 10, 200, 3],
  [Sword, 'Меч', 25, 500, 1],
  [Knife, 'Нож', 5, 300, 1],
  [Staff, 'Посох', 8, 300, 2],
  [LongBow, 'Длинный лук', 15, 200, 4],
  [Axe, 'Секира', 27, 800, 1],
  [StormStaff, 'Посох Бури', 10, 300, 3]
])('%p соответствует таблице оружия', (WeaponClass, name, attack, durability, range) => {
  const weapon = new WeaponClass();
  expect(weapon).toBeInstanceOf(Weapon);
  expect(weapon.name).toBe(name);
  expect(weapon.attack).toBe(attack);
  expect(weapon.durability).toBe(durability);
  expect(weapon.initDurability).toBe(durability);
  expect(weapon.range).toBe(range);
});

test('улучшенное оружие наследуется от обычного', () => {
  expect(new LongBow()).toBeInstanceOf(Bow);
  expect(new Axe()).toBeInstanceOf(Sword);
  expect(new StormStaff()).toBeInstanceOf(Staff);
});

test('прочность не становится отрицательной', () => {
  const weapon = new Weapon('Старый меч', 20, 10, 1);
  weapon.takeDamage(5);
  expect(weapon.durability).toBe(5);
  expect(weapon.isBroken()).toBe(false);
  weapon.takeDamage(50);
  expect(weapon.durability).toBe(0);
  expect(weapon.isBroken()).toBe(true);
});

test('при прочности ровно 30% урон полный, ниже - половина', () => {
  const sword = new Sword();
  sword.takeDamage(350);
  expect(sword.getDamage()).toBe(25);
  sword.takeDamage(1);
  expect(sword.getDamage()).toBe(12.5);
});

test('лук повторяет пример из задания, включая нулевую прочность', () => {
  const bow = new Bow();
  expect(bow.getDamage()).toBe(10);
  bow.takeDamage(100);
  expect(bow.getDamage()).toBe(10);
  bow.takeDamage(50);
  expect(bow.getDamage()).toBe(5);
  bow.takeDamage(150);
  expect(bow.getDamage()).toBe(0);
});

test('отрицательная прочность тоже не дает урона', () => {
  const weapon = new Sword();
  weapon.durability = -1;
  expect(weapon.getDamage()).toBe(0);
});

test('рука не изнашивается и не дает NaN в уроне', () => {
  const arm = new Arm();
  arm.takeDamage(10000);
  expect(arm.durability).toBe(Infinity);
  expect(arm.isBroken()).toBe(false);
  expect(arm.getDamage()).toBe(1);
});
