import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cases, validate } from './core.mjs';

for (const example of cases) {
  test(example.name, () => {
    assert.deepEqual(validate(example.input).map(step => step.status), example.expected);
    assert.deepEqual(validate(example.fixed).map(step => step.status), ['pass', 'pass', 'pass']);
  });
}

test('非对象及缺字段输入由 Schema 拒绝', () => {
  for (const input of ['null', '[]', '{}', '{"orderId":"ORD-1042","items":[]}']) {
    assert.deepEqual(validate(input).map(step => step.status), ['pass', 'fail', 'skip']);
  }
});

test('按 UTF-8 字节限制自定义输入', () => {
  assert.deepEqual(validate(JSON.stringify('中'.repeat(90_000))).map(step => step.status),
    ['fail', 'skip', 'skip']);
});
