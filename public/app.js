const $ = (id) => document.getElementById(id);
const form = $('form');
const format = (date, options) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', { timeZone: 'UTC', ...options });
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const NAMES = { working: 'takes a leave day', weekend: 'weekend' };

const showError = (message) => {
  $('result').hidden = true;
  $('error').hidden = false;
  $('error').textContent = message;
};

const showResult = ({ total, leaveDays, days }) => {
  $('error').hidden = true;
  $('count').textContent = plural(leaveDays, 'leave day');
  const holidays = days.filter((d) => d.kind === 'holiday').map((d) => `${d.name}, ${format(d.date, { day: 'numeric', month: 'long' })}`);
  $('detail').textContent = `${plural(total, 'day')} off in all${holidays.length ? `. ${holidays.length === 1 ? 'Holiday' : 'Holidays'}: ${holidays.join('; ')}` : ''}`;
  $('days').replaceChildren(
    ...days.map((day) => {
      const item = document.createElement('li');
      item.className = day.kind;
      item.textContent = format(day.date, { day: 'numeric' });
      const label = `${format(day.date, { weekday: 'long' })} ${format(day.date, { day: 'numeric', month: 'long' })}: ${day.name || NAMES[day.kind]}`;
      item.title = label;
      item.setAttribute('aria-label', label);
      return item;
    })
  );
  // Weeks start on Monday, so the first day moves to its own column.
  const weekday = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  $('days').firstElementChild.style.gridColumnStart = weekday === 0 ? 7 : weekday;
  $('result').hidden = false;
};

let latest = 0;
form.addEventListener('input', async () => {
  const from = form.elements.from.value;
  form.elements.to.min = from;
  if (!from || !form.elements.to.value) return;
  latest += 1;
  const mine = latest;
  try {
    const res = await fetch(`/api/leave-days?${new URLSearchParams(new FormData(form))}`);
    const body = await res.json();
    if (mine !== latest) return; // the dates were changed again meanwhile
    if (body.success) showResult(body.data);
    else showError(body.message);
  } catch {
    if (mine === latest) showError('No connection. Check your internet and try again.');
  }
});
form.addEventListener('submit', (event) => event.preventDefault());
