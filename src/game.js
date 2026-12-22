function play(players, maxRounds = 1000) {
  let alivePlayers = players.filter(player => !player.isDead());
  let round = 1;

  while (alivePlayers.length > 1 && round <= maxRounds) {
    console.log(`Ход ${round}.`);

    for (const player of alivePlayers) {
      if (!player.isDead()) {
        player.turn(alivePlayers);
      }

      alivePlayers = alivePlayers.filter(fighter => !fighter.isDead());

      if (alivePlayers.length <= 1) {
        break;
      }
    }

    round += 1;
  }

  if (alivePlayers.length === 1) {
    console.log(`Победитель: ${alivePlayers[0].name}.`);
    return alivePlayers[0];
  }

  if (alivePlayers.length > 1) {
    console.log('Достигнут предел ходов. Победитель не определен.');
  }

  return null;
}

module.exports = { play };
