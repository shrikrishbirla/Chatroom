const socket = io();
const messageArea = document.getElementById('messageArea');
const input = document.getElementById('input');
const messages = document.getElementById('messages');
const userInfo = document.getElementById('userInfo');
const messageBody = document.querySelector('.messageBody');
const userBody = document.querySelector('.userBody');
const usersList = document.getElementById('users');
let currentUser = '';


userInfo.addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('username');
    if (username && username.value.trim()) {
        currentUser = username.value.trim();
        sessionStorage.setItem('username', currentUser);
        socket.emit('set username', currentUser);
        userBody.classList.add('hidden');
        messageBody.classList.remove('hidden');
    }
    username.value = '';
});

messageArea.addEventListener('submit', function(e) {
    e.preventDefault();
    if (input.value.trim()) {
        socket.emit('group message', input.value);
        input.value = '';
    }
});

socket.on('group message', function(msg) {
    const item = document.createElement('li');
    item.textContent = msg;
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
});

socket.on('user list', function(users) {
    usersList.innerHTML = '';
    users.forEach(user => {
        const li = document.createElement('li');
        li.textContent = user === currentUser ? `${user} (You)` : user;
        usersList.appendChild(li);
    });
});

socket.on('connect', () => {
    console.log('[socket] connected');
})

window.addEventListener('load', () => {
    const storedUsername = sessionStorage.getItem('username');
    if (storedUsername) {
        currentUser = storedUsername;
        socket.emit('set username', currentUser);
        userBody.classList.add('hidden');
        messageBody.classList.remove('hidden');
    }
});
