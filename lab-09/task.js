const hits = document.getElementById('dead');
const misses = document.getElementById('lost');
const getHole = index => document.getElementById(`hole${index}`);

for (let index = 1; index <= 9; index++) {
  const hole = getHole(index);
  hole.addEventListener('click', () => {
    const counter = hole.classList.contains('hole_has-mole') ? hits : misses;
    counter.textContent = Number(counter.textContent) + 1;

    if (Number(hits.textContent) === 10 || Number(misses.textContent) === 5) {
      alert(Number(hits.textContent) === 10 ? 'Победа!' : 'Игра окончена');
      hits.textContent = '0';
      misses.textContent = '0';
    }
  });
}
