import Ajv from 'ajv';

export const schema = {
  type: 'object',
  additionalProperties: false,
  required: ['orderId', 'items'],
  properties: {
    orderId: { type: 'string', minLength: 1 },
    items: {
      type: 'array',
      minItems: 1,
      items: { type: 'string', minLength: 1 },
    },
  },
};

const checkSchema = new Ajv({ allErrors: true, ownProperties: true }).compile(schema);
export const expectedItems = ['BOOK', 'PEN'];
export const limit = 256 * 1024;
const skipped = { status: 'skip', message: '等待上一层通过。' };

export function validate(input) {
  let value;
  if (new TextEncoder().encode(input).length > limit) {
    return [{ status: 'fail', message: '输入超过 256 KiB。' }, skipped, skipped];
  }
  try {
    value = JSON.parse(input);
  } catch (error) {
    return [{ status: 'fail', message: error.message }, skipped, skipped];
  }

  const syntax = { status: 'pass', message: 'JSON 可正常解析。' };
  if (!checkSchema(value)) {
    const message = checkSchema.errors.map(error =>
      `${error.instancePath || '/'} ${error.message}`).join(' · ');
    return [syntax, { status: 'fail', message }, skipped];
  }

  const shape = { status: 'pass', message: '订单号为非空字符串，明细为非空字符串数组。' };
  const missing = expectedItems.filter(item => !value.items.includes(item));
  return [syntax, shape, missing.length
    ? { status: 'fail', message: `缺少预期商品 ${missing.join('、')}。` }
    : { status: 'pass', message: '明细包含 BOOK 和 PEN。' }];
}

const fixed = JSON.stringify({ orderId: 'ORD-1042', items: expectedItems }, null, 2);
export const cases = [
  {
    name: '遗漏商品', input: JSON.stringify({ orderId: 'ORD-1042', items: ['BOOK'] }, null, 2),
    expected: ['pass', 'pass', 'fail'], fixed,
  },
  {
    name: '字段类型错误', input: JSON.stringify({ orderId: 'ORD-1042', items: 'BOOK, PEN' }, null, 2),
    expected: ['pass', 'fail', 'skip'], fixed,
  },
  {
    name: 'JSON 截断', input: fixed.slice(0, -1),
    expected: ['fail', 'skip', 'skip'], fixed,
  },
];
