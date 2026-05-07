const http = require('http');

const port = process.env.PORT || process.argv[2] || 3000;

const server = http.createServer((req, res) => {
    // 1. Функція для встановлення спільних заголовків безпеки та CORS
    const setSecurityHeaders = (res) => {
        // Забороняє браузеру вгадувати тип контенту (захист від XSS)
        res.setHeader('X-Content-Type-Options', 'nosniff');
        // Забороняє відображати сайт в iframe (захист від Clickjacking)
        res.setHeader('X-Frame-Options', 'DENY');
        // Не передає адресу сайту при переході за посиланнями
        res.setHeader('Referrer-Policy', 'no-referrer');
        // Дозволяємо запити з будь-яких доменів (CORS)
        res.setHeader('Access-Control-Allow-Origin', '*');
    };

    // Обробка OPTIONS запиту (Preflight для CORS)
    if (req.method === 'OPTIONS' && req.url === '/health') {
        res.writeHead(204);
        return res.end();
    }

    // 2. Маршрут /health (Health Check)
    if (req.method === 'GET' && req.url === '/health') {
        setSecurityHeaders(res);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ ok: true }));
    }

    // 3. Маршрут /boom (Симуляція помилки)
    if (req.method === 'GET' && req.url === '/boom') {
        setSecurityHeaders(res);
        // Ми використовуємо try-catch або просто повертаємо 500, 
        // щоб сервер не "впав", а просто відповів про помилку
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        return res.end('Internal Server Error');
    }

    // Всі інші маршрути
    res.writeHead(404);
    res.end();
});

// Глобальний обробник помилок, щоб сервер не падав при непередбачуваних помилках
process.on('uncaughtException', (err) => {
    console.error('Критична помилка:', err);
});

server.listen(port, () => {
    console.log(`Production-ready server on port ${port}`);
});