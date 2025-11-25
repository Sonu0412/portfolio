const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const server = http.createServer((req, res) => {
    // Serve static files
    if (req.method === 'GET' && req.url !== '/submit-form') {
        let filePath = '.' + req.url;
        if (filePath === './') {
            filePath = './index.html';
        }

        const extname = String(path.extname(filePath)).toLowerCase();
        const mimeTypes = {
            '.html': 'text/html',
            '.js': 'text/javascript',
            '.css': 'text/css',
            '.json': 'application/json',
            '.png': 'image/png',
            '.jpg': 'image/jpg',
            '.gif': 'image/gif',
            '.svg': 'image/svg+xml',
        };

        const contentType = mimeTypes[extname] || 'application/octet-stream';

        fs.readFile(filePath, (error, content) => {
            if (error) {
                if (error.code == 'ENOENT') {
                    res.writeHead(404, { 'Content-Type': 'text/html' });
                    res.end('404: File Not Found');
                } else {
                    res.writeHead(500);
                    res.end('Sorry, check with the site admin for error: ' + error.code + ' ..\n');
                }
            } else {
                res.writeHead(200, { 'Content-Type': contentType });
                res.end(content, 'utf-8');
            }
        });
    }
    // Handle form submission
    else if (req.method === 'POST' && req.url === '/submit-form') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            const dataFilePath = path.join(__dirname, 'data.json');
            fs.readFile(dataFilePath, 'utf8', (err, fileData) => {
                if (err) {
                    console.error(err);
                    res.writeHead(500, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ message: 'Error reading data file.' }));
                    return;
                }

                let json = [];
                try {
                    json = JSON.parse(fileData);
                } catch (e) {
                    // File might be empty or malformed, start with an empty array
                }

                const newEntry = JSON.parse(body);
                const newId = json.length > 0 ? Math.max(...json.map(item => item.id || 0)) + 1 : 1;
                newEntry.id = newId;
                json.push(newEntry);

                fs.writeFile(dataFilePath, JSON.stringify(json, null, 4), 'utf8', (err) => {
                    if (err) {
                        console.error(err);
                        res.writeHead(500, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ message: 'Error writing to data file.' }));
                        return;
                    }
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ message: 'Data saved successfully!' }));
                });
            });
        });
    } else {
        res.writeHead(405, { 'Content-Type': 'text/html' });
        res.end('Method Not Allowed');
    }
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/
`);
    console.log('Navigate to http://localhost:3000 in your browser.');
});
