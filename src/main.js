import { featured } from './projects.js';
import { setupSketchpad } from './sketch.js';

const refreshInk = setupSketchpad();

const projectDialog = document.querySelector('#projects');
document.querySelector('#open-projects').addEventListener('click', () => projectDialog.showModal());
projectDialog.addEventListener('click', event => {
  if (event.target === projectDialog) projectDialog.close();
});

const featuredList = document.querySelector('#featured');
for (const project of featured) {
  const item = document.createElement('li');
  const link = document.createElement('a');
  const summary = document.createElement('p');
  link.textContent = project.name;
  link.href = project.repo;
  summary.textContent = project.summary;
  item.append(link, summary);
  featuredList.append(item);
}

const inks = [
  { key: 'blue', name: 'Blue', paper: '#fdfdfc' },
  { key: 'rose', name: 'Rose', paper: '#fff8f6' },
  { key: 'pine', name: 'Pine green', paper: '#f7fbf4' },
  { key: 'chalk', name: 'Chalk', paper: '#1c202a' },
];
const inkStatus = document.querySelector('#ink-status');
const themeColor = document.querySelector('meta[name="theme-color"]');
let selectedInk = 0;

try {
  const saved = localStorage.getItem('portfolio-ink');
  selectedInk = Math.max(0, inks.findIndex(ink => ink.key === saved));
} catch {
  // Color selection remains available for the current page.
}

function paint(announce = false) {
  const ink = inks[selectedInk];
  document.documentElement.dataset.ink = ink.key;
  themeColor.content = ink.paper;
  refreshInk();
  if (announce) inkStatus.textContent = `${ink.name} ink`;
}

document.querySelector('#change-ink').addEventListener('click', () => {
  selectedInk = (selectedInk + 1) % inks.length;
  paint(true);
  try {
    localStorage.setItem('portfolio-ink', inks[selectedInk].key);
  } catch {
    // Some privacy settings disable storage.
  }
});
paint();
