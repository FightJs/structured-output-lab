import { cases, schema, expectedItems, validate } from './core.mjs';

const form = document.querySelector('#lab');
const selector = document.querySelector('#example');
const input = document.querySelector('#input');
const results = document.querySelector('#results');
const layers = ['JSON 语法', 'Schema 结构', '业务完整性'];
const statuses = { pass: '通过', fail: '失败', skip: '跳过' };

for (const [index, example] of cases.entries()) {
  selector.add(new Option(example.name, index));
}

function render() {
  results.replaceChildren(...validate(input.value).map(({ status, message }, index) => {
    const row = document.createElement('li');
    const tag = document.createElement('strong');
    tag.dataset.status = status;
    tag.textContent = statuses[status];
    const detail = document.createElement('p');
    detail.textContent = message;
    row.append(layers[index], tag, detail);
    return row;
  }));
}

function load(field) {
  input.value = cases[selector.value][field];
  render();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  render();
});
input.addEventListener('input', () => {
  if (!results.querySelector('li')) return;
  results.textContent = '输入已修改，请重新运行检查。';
});
selector.addEventListener('change', () => load('input'));
document.querySelector('#fixed').addEventListener('click', () => load('fixed'));
document.querySelector('#download').addEventListener('click', () => {
  const data = JSON.stringify({ schema, expectedItems, ...cases[selector.value] }, null, 2);
  const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'structured-output-case.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
document.querySelector('#schema').textContent = JSON.stringify(schema, null, 2);
load('input');
