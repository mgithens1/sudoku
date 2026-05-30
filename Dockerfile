FROM node:20-alpine
WORKDIR /app
COPY public/ /app/public/
EXPOSE 3000
CMD ["node", "-e", "\
const http = require('http'); \
const fs = require('fs'); \
const path = require('path'); \
const port = process.env.PORT || 3000; \
const server = http.createServer((req, res) => { \
  let url = req.url === '/' ? '/index.html' : req.url; \
  let filePath = path.join(__dirname, 'public', url); \
  const ext = path.extname(filePath); \
  const mimeTypes = { \
    '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', \
    '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' \
  }; \
  fs.readFile(filePath, (err, data) => { \
    if (err) { \
      res.writeHead(404); \
      res.end('Not Found'); \
      return; \
    } \
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'text/plain' }); \
    res.end(data); \
  }); \
}); \
server.listen(port, '0.0.0.0', () => { \
  console.log('Sudoku server running on port ' + port); \
}); \
"]
