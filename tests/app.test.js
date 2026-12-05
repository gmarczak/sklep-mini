import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp, products } from '../app.js';

let server;
let base;

before(async () => {
  server = createApp();
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test('GET / zwraca stronę główną', async () => {
  const res = await fetch(`${base}/`);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Sklep mini/);
});

test('GET /products zwraca listę produktów', async () => {
  const res = await fetch(`${base}/products`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.deepEqual(body, products);
  assert.ok(body.length > 0);
});

test('każdy produkt ma id, nazwę i cenę', () => {
  for (const p of products) {
    assert.equal(typeof p.id, 'number');
    assert.equal(typeof p.name, 'string');
    assert.ok(p.price > 0);
  }
});

test('nieznany adres zwraca 404', async () => {
  const res = await fetch(`${base}/nie-ma-takiego`);
  assert.equal(res.status, 404);
});
