import http from 'node:http';

// Przykładowe dane: produkty małego sklepu z kawą.
export const products = [
  { id: 1, name: 'Kawa ziarnista 1 kg', price: 69.0 },
  { id: 2, name: 'Kawa mielona 250 g', price: 24.9 },
  { id: 3, name: 'Kubek ceramiczny', price: 19.0 },
  { id: 4, name: 'Zaparzacz do kawy', price: 49.0 },
  { id: 5, name: 'Kawa w saszetce', price: 13.5 }
];

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

export function handle(req, res) {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  const path = new URL(req.url, 'http://localhost').pathname;

  if (req.method === 'GET' && path === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1>Sklep mini</h1><p>Zobacz <a href="/products">/products</a>.</p>');
    return;
  }

  if (req.method === 'GET' && path === '/products') {
    sendJson(res, 200, products);
    return;
  }

  sendJson(res, 404, { error: 'Nie znaleziono' });
}

export function createApp() {
  return http.createServer(handle);
}
