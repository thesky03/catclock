function updateClock() {
    // Get current time
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    // Update digital clock
    const timeDisplay = document.getElementById('timeDisplay');
    timeDisplay.textContent = `${hours}:${minutes}:${seconds}`;

    // Calculate angles for analog clock
    const secondsRotation = (seconds / 60) * 360;
    const minutesRotation = (minutes / 60) * 360 + (seconds / 60) * 6;
    const hoursRotation = (hours % 12 / 12) * 360 + (minutes / 60) * 30;

    // Update analog clock hands
    document.getElementById('secondHand').style.transform = `rotate(${secondsRotation}deg)`;
    document.getElementById('minuteHand').style.transform = `rotate(${minutesRotation}deg)`;
    document.getElementById('hourHand').style.transform = `rotate(${hoursRotation}deg)`;

    // Update cat's pupils to follow second hand
    updatePupils(secondsRotation);
}

function updatePupils(secondsRotation) {
    const pupilLeft = document.querySelector('.pupil-left');
    const pupilRight = document.querySelector('.pupil-right');

    // Convert rotation to pupil position
    // The pupils move in a circle following the second hand
    const angle = (secondsRotation * Math.PI) / 180;
    const radius = 8; // Distance from center of eye

    const xOffset = Math.cos(angle - Math.PI / 2) * radius;
    const yOffset = Math.sin(angle - Math.PI / 2) * radius;

    pupilLeft.style.transform = `translate(${xOffset}px, ${yOffset}px)`;
    pupilRight.style.transform = `translate(${xOffset}px, ${yOffset}px)`;
}

// Update clock every 1000ms (1 second)
setInterval(updateClock, 1000);

// Initial call to avoid delay
updateClock();

// Add some personality - random blink animation
function randomBlink() {
    const eyes = document.querySelectorAll('.eye');
    eyes.forEach(eye => {
        eye.style.animation = 'none';
        setTimeout(() => {
            eye.style.animation = 'blink 3s infinite';
        }, 10);
    });
}

// Blink occasionally
setInterval(() => {
    if (Math.random() > 0.7) {
        randomBlink();
    }
}, 3000);
