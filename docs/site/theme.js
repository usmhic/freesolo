// The mission at the top of the pitch. Answers are matched on the page, the way the game does it:
// any of the accepted ones, whatever the accents, the capitals or the digits.
{
  const place = document.querySelector('.place');
  if (place) {
    const form = place.querySelector('form');
    const input = form.querySelector('input');
    const output = form.querySelector('output');
    const story = form.querySelector('.story-side');
    const hints = JSON.parse(output.dataset.hints);
    const plain = (text) =>
      text
        .toLowerCase()
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .replace(/[٠-٩]/g, (digit) => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit))
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim();
    const accepted = JSON.parse(place.dataset.accepted).map(plain);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const answer = plain(input.value);
      if (!answer) return input.focus();
      if (!accepted.some((right) => answer === right || answer.split(' ').includes(right))) {
        output.textContent = output.dataset.wrong;
        input.select();
        return;
      }
      place.classList.add('solved');
      form.querySelector('.ask-side').hidden = true;
      story.hidden = false;
      story.focus({ preventScroll: true });
    });
    let next = 0;
    form.querySelector('.hint').addEventListener('click', () => {
      output.textContent = hints[next % hints.length];
      next++;
    });
  }
}
