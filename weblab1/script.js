const button = document.getElementById('button');
const message = document.getElementById('message');

button.addEventListener('click', function() {
    if (message.style.display === 'none' || message.style.display === '') {
        message.style.display = 'block';
    } else {
        message.style.display = 'none';
    }
});