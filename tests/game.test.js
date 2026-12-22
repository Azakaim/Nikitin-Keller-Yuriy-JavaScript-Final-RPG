const { Player } = require('../src/players');
const { play } = require('../src/game');

beforeEach(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('пустой список не имеет победителя', () => {
  expect(play([])).toBeNull();
});

test('единственный живой игрок сразу считается победителем', () => {
  const winner = new Player(0, 'Живой');
  const dead = new Player(1, 'Мертвый');
  dead.life = 0;
  const turn = jest.spyOn(winner, 'turn');
  expect(play([winner, dead])).toBe(winner);
  expect(turn).not.toHaveBeenCalled();
});

test('настоящий бой двух персонажей заканчивается одним живым победителем', () => {
  const first = new Player(0, 'Первый');
  const second = new Player(1, 'Второй');

  for (const player of [first, second]) {
    jest.spyOn(player, 'getLuck').mockReturnValue(1);
    jest.spyOn(player, 'isAttackBlocked').mockReturnValue(false);
    jest.spyOn(player, 'dodged').mockReturnValue(false);
  }

  const winner = play([first, second]);
  expect(winner).toBe(first);
  expect(first.isDead()).toBe(false);
  expect(second.isDead()).toBe(true);
});

test('погибший персонаж не получает ход', () => {
  const dead = new Player(-1, 'Мертвый');
  const strong = new Player(0, 'Сильный');
  const weak = new Player(1, 'Слабый');
  dead.life = 0;
  weak.life = 1;
  jest.spyOn(strong, 'getLuck').mockReturnValue(1);
  jest.spyOn(weak, 'isAttackBlocked').mockReturnValue(false);
  jest.spyOn(weak, 'dodged').mockReturnValue(false);
  const deadTurn = jest.spyOn(dead, 'turn');
  const weakTurn = jest.spyOn(weak, 'turn');
  expect(play([dead, strong, weak])).toBe(strong);
  expect(deadTurn).not.toHaveBeenCalled();
  expect(weakTurn).not.toHaveBeenCalled();
});

test('при нулевом уроне предел ходов останавливает бой без выдуманного победителя', () => {
  const first = new Player(0, 'Первый');
  const second = new Player(1, 'Второй');
  jest.spyOn(first, 'getLuck').mockReturnValue(0);
  jest.spyOn(second, 'getLuck').mockReturnValue(0);
  expect(play([first, second], 3)).toBeNull();
  expect(first.life).toBe(100);
  expect(second.life).toBe(100);
});
