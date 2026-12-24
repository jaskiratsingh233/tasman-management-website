const CONTACT_EMAIL = 'hello@example.com'; // replace with the real address

const mailto = ({name, phone, service, message}) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${service} enquiry from ${name}`)}` +
  `&body=${encodeURIComponent(`${message}\n\n${name}\n${phone}`)}`;
console.assert(mailto({name:'A&B', phone:'', service:'New build', message:'x?y'}).split('&').length === 2, 'mailto values must be encoded');

const $ = id => document.getElementById(id);
const form = $('enquiry');
if ($('email-link')) {
  $('email-link').textContent = CONTACT_EMAIL;
  $('email-link').href = `mailto:${CONTACT_EMAIL}`;
}
$('year').textContent = new Date().getFullYear();

// theme: follows the device until the visitor chooses, then remembers the choice
const root = document.documentElement, toggle = document.querySelector('.theme');
const device = matchMedia('(prefers-color-scheme: dark)');
const showTheme = () => {
  const dark = (root.dataset.theme || (device.matches ? 'dark' : 'light')) === 'dark';
  root.classList.toggle('dark', dark);
  toggle.setAttribute('aria-pressed', dark);
  document.querySelector('meta[name=theme-color]').content = dark ? '#1d2126' : '#f4f5f6';
};
toggle.addEventListener('click', () => {
  const next = root.classList.contains('dark') ? 'light' : 'dark';
  const apply = () => {
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
    showTheme();
  };
  document.startViewTransition ? document.startViewTransition(apply) : apply();
});
device.addEventListener('change', showTheme);
showTheme();


const explorer = document.querySelector('.explorer');
if (explorer) {
const play = () => explorer.querySelectorAll('.scene').forEach(g =>
  g.classList.toggle('on', g.classList.contains(explorer.querySelector(':checked').id)));
new IntersectionObserver(([e], seen) => { if (e.isIntersecting) { play(); seen.disconnect(); } }, {threshold: .4})
  .observe(explorer.querySelector('.stage'));
explorer.addEventListener('change', play);

// the service picked here travels to the contact page
explorer.addEventListener('change', e => document.querySelectorAll('a[href^="contact.html"]')
  .forEach(a => a.href = `contact.html?service=${encodeURIComponent(e.target.value)}`));
}

if (form) {
const wanted = new URLSearchParams(location.search).get('service');
if ([...$('service').options].some(o => o.value === wanted)) $('service').value = wanted;

const check = field => {
  const bad = !field.value.trim();
  field.setAttribute('aria-invalid', bad);
  $(`${field.id}-error`).textContent = bad ? field.dataset.error : '';
  return !bad;
};
const required = [...form.querySelectorAll('[required]')];
required.forEach(f => {
  f.addEventListener('blur', () => f.value && check(f));
  f.addEventListener('input', () => f.getAttribute('aria-invalid') === 'true' && check(f));
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const invalid = required.filter(f => !check(f));
  if (invalid.length) return invalid[0].focus();
  location.href = mailto(Object.fromEntries(new FormData(form)));
});
}
