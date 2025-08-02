 // DOM Element References
const timerDisplay = document.getElementById('timer-display');
const startPauseBtn = document.getElementById('start-pause-btn');
const resetLapBtn = document.getElementById('reset-lap-btn');
const lapsContainer = document.getElementById('laps-container');
const lapsHeader = document.getElementById('laps-header');
const exportBtn = document.getElementById('export-btn');
const recordingIndicator = document.getElementById('recording-indicator');

// Stopwatch State Variables
let tInterval;
let savedTime = 0;
let paused = true;
let running = false;

// Lap data storage
let lapTimes = [];

// --- Initial Setup ---
window.onload = () => {
    updateButtonStates();
    updateExportButton();
};

// --- Event Listeners ---
startPauseBtn.addEventListener('click', handleStartPause);
resetLapBtn.addEventListener('click', handleResetLap);
exportBtn.addEventListener('click', exportLapsToCSV);

document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') return;
    if (e.code === 'Space') { e.preventDefault(); handleStartPause(); } 
    else if (e.code === 'KeyL' && running) { handleResetLap(); } 
    else if (e.code === 'KeyR' && !running && savedTime > 0) { handleResetLap(); }
});

// --- Event Handlers ---
function handleStartPause() {
    if (paused) startTimer();
    else pauseTimer();
}

function handleResetLap() {
    if (running) recordLap();
    else resetTimer();
}

// --- Core Functions ---
function startTimer() {
    paused = false;
    running = true;
    const startTime = new Date().getTime() - savedTime;
    tInterval = setInterval(() => updateTime(startTime), 1);
    updateButtonStates();
    recordingIndicator.classList.remove('opacity-0');
}

function pauseTimer() {
    paused = true;
    running = false;
    clearInterval(tInterval);
    updateButtonStates();
    recordingIndicator.classList.add('opacity-0');
}

function resetTimer() {
    paused = true;
    running = false;
    clearInterval(tInterval);
    savedTime = 0;
    lapTimes = [];
    timerDisplay.innerHTML = '00:00:00<span class="text-3xl md:text-4xl text-gray-300">.000</span>';
    lapsContainer.innerHTML = '<p id="no-laps-message" class="text-center text-gray-400 pt-4">No laps recorded yet.</p>';
    lapsHeader.classList.add('hidden');
    updateButtonStates();
    updateExportButton();
}

function recordLap() {
    if (!running) return;
    const totalTime = savedTime;
    lapTimes.push(totalTime);
    renderLaps();
    updateExportButton();
}

// --- UI & Helper Functions ---
function updateTime(startTime) {
    const currentTime = new Date().getTime();
    savedTime = currentTime - startTime;
    timerDisplay.innerHTML = formatTime(savedTime, true);
}

function renderLaps() {
    // Show header and remove "no laps" message
    lapsHeader.classList.remove('hidden');
    const noLapsEl = document.getElementById('no-laps-message');
    if (noLapsEl) noLapsEl.remove();

    lapsContainer.innerHTML = ''; // Clear previous laps to re-render
    
    // Calculate all split times to find the fastest and slowest
    const splitTimes = lapTimes.map((totalTime, index) => {
        const previousLapTotalTime = lapTimes[index - 1] || 0;
        return totalTime - previousLapTotalTime;
    });

    let fastestSplit = Infinity;
    let slowestSplit = 0;
    if (splitTimes.length > 1) { // Only calculate if there's more than one lap to compare
        fastestSplit = Math.min(...splitTimes);
        slowestSplit = Math.max(...splitTimes);
    }
    
    // Iterate through lap times in reverse to display newest first
    lapTimes.slice().reverse().forEach((totalTime, index) => {
        const lapNumber = lapTimes.length - index;
        const previousLapTotalTime = lapTimes[lapTimes.length - index - 2] || 0;
        const splitTime = totalTime - previousLapTotalTime;

        const lapElement = document.createElement('div');
        let classList = 'lap-item flex justify-between items-center p-2 rounded-lg bg-black bg-opacity-20 text-sm';

        // Add classes for fastest/slowest lap
        if (splitTimes.length > 1) {
            if (splitTime === fastestSplit) classList += ' fastest-lap';
            if (splitTime === slowestSplit) classList += ' slowest-lap';
        }
        
        lapElement.className = classList;
        lapElement.innerHTML = `
            <span class="font-semibold w-1/4 pl-1">Lap ${lapNumber}</span>
            <span class="font-roboto-mono w-1/2 text-center text-gray-300">+${formatTime(splitTime, false)}</span>
            <span class="font-roboto-mono w-1/2 text-right">${formatTime(totalTime, false)}</span>
        `;
        lapsContainer.appendChild(lapElement);
    });
}

function updateButtonStates() {
    const baseClasses = 'py-3 px-4 rounded-lg text-lg font-semibold transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-opacity-50';
    if (running) {
        startPauseBtn.textContent = 'Pause';
        startPauseBtn.className = `${baseClasses} bg-orange-500 hover:bg-orange-600 text-white focus:ring-orange-400`;
        resetLapBtn.textContent = 'Lap';
        resetLapBtn.className = `${baseClasses} bg-purple-500 hover:bg-purple-600 text-white focus:ring-purple-400`;
        resetLapBtn.disabled = false;
    } else {
        startPauseBtn.textContent = 'Start';
        startPauseBtn.className = `${baseClasses} bg-green-500 hover:bg-green-600 text-white focus:ring-green-400`;
        resetLapBtn.textContent = 'Reset';
        if (savedTime === 0) {
            resetLapBtn.className = `${baseClasses} bg-gray-700 text-gray-400 cursor-not-allowed`;
            resetLapBtn.disabled = true;
        } else {
            resetLapBtn.className = `${baseClasses} bg-red-700 hover:bg-red-800 text-white focus:ring-red-500`;
            resetLapBtn.disabled = false;
        }
    }
}

function updateExportButton() {
    exportBtn.disabled = lapTimes.length === 0;
}

function formatTime(timeInMs, showMillisecondsSpan) {
    const time = new Date(timeInMs);
    const hours = pad(time.getUTCHours());
    const minutes = pad(time.getUTCMinutes());
    const seconds = pad(time.getUTCSeconds());
    const milliseconds = pad3(time.getUTCMilliseconds());
    
    if (showMillisecondsSpan) {
        return `${hours}:${minutes}:${seconds}<span class="text-3xl md:text-4xl text-gray-300">.${milliseconds}</span>`;
    }
    return `${hours}:${minutes}:${seconds}.${milliseconds}`;
}

function pad(num) { return num.toString().padStart(2, '0'); }
function pad3(num) { return num.toString().padStart(3, '0'); }

function exportLapsToCSV() {
    if (lapTimes.length === 0) return;
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Lap,Split Time,Total Time\r\n";
    
    let lastCsvLapTime = 0;
    lapTimes.forEach((totalTime, index) => {
        const lapNumber = index + 1;
        const splitTime = totalTime - lastCsvLapTime;
        lastCsvLapTime = totalTime;
        
        const row = `${lapNumber},"${formatTime(splitTime, false)}","${formatTime(totalTime, false)}"`;
        csvContent += row + "\r\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "stopwatch_laps.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}