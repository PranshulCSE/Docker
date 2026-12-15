const http = require('http');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const FILE = path.join(DATA_DIR, 'counter.txt');

fs.mkdirSync(DATA_DIR, { recursive: true });

function readCount() {
  try {
    return parseInt(fs.readFileSync(FILE, 'utf8')) || 0;
  } catch {
    return 0;
  }
}

const server = http.createServer((req, res) => {
  if (req.url === '/favicon.ico') {
    res.statusCode = 204;
    return res.end();
  }
  const count = readCount() + 1;
  fs.writeFileSync(FILE, String(count));
  res.end(`This Page has been viewed ${count} times.\n`);
});

server.listen(8080, () => console.log('Server has been started on port 8080'));