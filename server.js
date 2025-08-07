const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const session = require('express-session');

const sessionMiddleware = session({
    secret: '!6uhsbaAgjsdbY3462FHSDKosa982y1gh%&13%29eh^@711',
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: false
    }
});

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

app.use(express.static('public'));
app.use(sessionMiddleware);

io.use((socket, next) => {
    sessionMiddleware(socket.request, {}, next);
});

const users = new Map();
const chatHistory = [];
const MAX_HISTORY = 100;

function sendUserList() {
    const usernames = Array.from(users.values());
    io.emit('user list', usernames);
}

io.on('connection', (socket) => {
    const session = socket.request.session;

    if (session.username) {
        users.set(socket.id, session.username);
        sendUserList();
    }

    chatHistory.forEach((message) => {
        socket.emit('group message', message);
    });

    socket.on('set username', (username) => {
        session.username = username;
        session.save();
        users.set(socket.id, username);
        console.log(`${username} connected`);
        sendUserList();
    });

    socket.on('group message', (msg) => {
        const username = users.get(socket.id) || 'Anonymous';
        const formatted = `${username}: ${msg}`;
        chatHistory.push(formatted);
        if (chatHistory.length > MAX_HISTORY) {
            chatHistory.shift();
        }
        io.emit('group message', formatted);
    });


    socket.on('disconnect', () => {
        const username = users.get(socket.id);
        console.log(`${username || 'User'} disconnected`);
        users.delete(socket.id);
        sendUserList();
    });
});

server.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});
