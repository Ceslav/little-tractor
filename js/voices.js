(() => {
  const players = document.querySelectorAll('audio');
  const slow = document.querySelector('#slow');
  function applySpeed() {
    for (const player of players) {
      player.playbackRate = slow.checked ? 0.85 : 1;
    }
  }
  for (const player of players) {
    player.addEventListener('play', () => {
      for (const other of players) {
        if (other !== player) other.pause();
      }
      applySpeed();
    });
  }
  slow.addEventListener('change', applySpeed);
  applySpeed();
})();
