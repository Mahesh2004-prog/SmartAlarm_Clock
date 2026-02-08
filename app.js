// Alarm Clock Application
class SmartAlarmClock {
    constructor() {
        this.alarms = [];
        this.currentAlarm = null;
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isListening = false;
        this.alarmSound = document.getElementById('alarmSound');
        this.speechTested = false;
        
        this.init();
    }

    init() {
        this.setupVoiceRecognition();
        this.updateTime();
        setInterval(() => this.updateTime(), 1000);
        setInterval(() => this.checkAlarms(), 1000);
        this.setupMicButton();
        this.setupTextInput();
        this.loadAlarms();
        this.initializeSpeechSynthesis();
    }

    initializeSpeechSynthesis() {
        // Some browsers require user interaction before TTS works
        // Test if speech synthesis is working by trying to get voices
        if ('speechSynthesis' in window) {
            // Load voices (some browsers need this)
            const loadVoices = () => {
                const voices = this.synthesis.getVoices();
                if (voices.length === 0) {
                    // Voices might not be loaded yet, try again
                    setTimeout(loadVoices, 100);
                }
            };
            loadVoices();
            
            // Chrome needs voices to be loaded
            if (this.synthesis.onvoiceschanged !== undefined) {
                this.synthesis.onvoiceschanged = loadVoices;
            }
        }
    }

    setupVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            try {
                const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
                this.recognition = new SpeechRecognition();
                this.recognition.continuous = false;
                this.recognition.interimResults = false;
                this.recognition.lang = 'en-US';

                this.recognition.onstart = () => {
                    this.isListening = true;
                    this.updateMicButton(true);
                    this.updateVoiceStatus('Listening...');
                    this.updateCommandDisplay('');
                };

                this.recognition.onresult = (event) => {
                    if (event.results.length > 0 && event.results[0].length > 0) {
                        const command = event.results[0][0].transcript.toLowerCase();
                        this.updateCommandDisplay(command);
                        this.processCommand(command);
                    }
                };

                this.recognition.onerror = (event) => {
                    console.error('Speech recognition error:', event.error);
                    this.isListening = false;
                    this.updateMicButton(false);
                    
                    let errorMessage = 'Error occurred';
                    if (event.error === 'not-allowed') {
                        errorMessage = 'Microphone permission denied. Please allow microphone access.';
                        this.updateVoiceStatus('Permission denied - Please allow microphone access');
                    } else if (event.error === 'no-speech') {
                        errorMessage = 'No speech detected. Please try again.';
                        this.updateVoiceStatus('No speech detected');
                    } else if (event.error === 'audio-capture') {
                        errorMessage = 'No microphone found. Please check your microphone.';
                        this.updateVoiceStatus('No microphone found');
                    } else if (event.error === 'network') {
                        errorMessage = 'Network error. Please check your internet connection.';
                        this.updateVoiceStatus('Network error');
                    } else {
                        this.updateVoiceStatus('Error: ' + event.error);
                    }
                    
                    if (event.error !== 'no-speech') {
                        this.speak(errorMessage);
                    }
                };

                this.recognition.onend = () => {
                    this.isListening = false;
                    this.updateMicButton(false);
                    if (!this.recognition.error) {
                        this.updateVoiceStatus('');
                    }
                };
            } catch (error) {
                console.error('Error setting up speech recognition:', error);
                this.recognition = null;
                this.updateVoiceStatus('Speech recognition not available');
                alert('Error initializing speech recognition. Please refresh the page and try again.');
            }
        } else {
            this.recognition = null;
            this.updateVoiceStatus('Speech recognition not supported in this browser');
            alert('Your browser does not support speech recognition. Please use Chrome or Edge.');
        }
    }

    setupMicButton() {
        const micButton = document.getElementById('micButton');
        micButton.addEventListener('click', () => {
            // Test speech synthesis on first user interaction (required by some browsers)
            if (!this.speechTested) {
                this.testSpeechSynthesis();
                this.speechTested = true;
            }

            if (!this.recognition) {
                this.updateVoiceStatus('Speech recognition not available');
                this.speak('Speech recognition is not available. Please use Chrome or Edge browser.');
                return;
            }

            if (this.isListening) {
                try {
                    this.recognition.stop();
                } catch (error) {
                    console.error('Error stopping recognition:', error);
                    this.isListening = false;
                    this.updateMicButton(false);
                }
            } else {
                try {
                    this.recognition.start();
                } catch (error) {
                    console.error('Error starting recognition:', error);
                    this.updateVoiceStatus('Error: ' + error.message);
                    this.speak('Could not start voice recognition. Please try again.');
                    
                    // If it's a permission error, provide helpful message
                    if (error.message.includes('permission') || error.message.includes('denied')) {
                        this.updateVoiceStatus('Please allow microphone access');
                        this.speak('Please allow microphone access in your browser settings.');
                    }
                }
            }
        });
    }

    testSpeechSynthesis() {
        // Some browsers require user interaction before TTS works
        // Test with a silent utterance to "wake up" the TTS engine
        if ('speechSynthesis' in window) {
            try {
                const testUtterance = new SpeechSynthesisUtterance('');
                testUtterance.volume = 0;
                this.synthesis.speak(testUtterance);
                this.synthesis.cancel(); // Immediately cancel the silent test
            } catch (error) {
                console.warn('Speech synthesis test failed:', error);
            }
        }
    }

    setupTextInput() {
        const timeInput = document.getElementById('timeInput');
        const setAlarmButton = document.getElementById('setAlarmButton');

        // Set alarm on button click
        setAlarmButton.addEventListener('click', () => {
            this.handleTextInput();
        });

        // Set alarm on Enter key
        timeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleTextInput();
            }
        });
    }

    handleTextInput() {
        const timeInput = document.getElementById('timeInput');
        const timeText = timeInput.value.trim();

        if (!timeText) {
            this.speak('Please enter a time');
            timeInput.focus();
            return;
        }

        const timeMatch = this.extractTime(timeText);
        if (timeMatch) {
            this.setAlarm(timeMatch.hours, timeMatch.minutes, timeMatch.period);
            timeInput.value = '';
            timeInput.focus();
        } else {
            this.speak('I could not understand the time. Please enter time like 7:30 AM or 19:30');
            timeInput.focus();
        }
    }

    updateMicButton(listening) {
        const micButton = document.getElementById('micButton');
        const micButtonText = document.getElementById('micButtonText');
        
        if (listening) {
            micButton.classList.add('listening');
            micButtonText.textContent = 'Listening...';
        } else {
            micButton.classList.remove('listening');
            micButtonText.textContent = 'Click to Speak';
        }
    }

    updateVoiceStatus(message) {
        document.getElementById('voiceStatus').textContent = message;
    }

    updateCommandDisplay(command) {
        document.getElementById('commandDisplay').textContent = `You said: "${command}"`;
    }

    speak(text) {
        if (!text || text.trim() === '') {
            return;
        }

        // Check if speech synthesis is available
        if (!('speechSynthesis' in window)) {
            console.warn('Speech synthesis not supported in this browser');
            return;
        }

        try {
            // Cancel any ongoing speech
            if (this.synthesis.speaking) {
                this.synthesis.cancel();
                // Wait a bit for cancellation to complete
                setTimeout(() => {
                    this.speakText(text);
                }, 100);
            } else {
                this.speakText(text);
            }
        } catch (error) {
            console.error('Error in speak function:', error);
        }
    }

    speakText(text) {
        try {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;
            utterance.lang = 'en-US';

            // Error handling
            utterance.onerror = (event) => {
                console.error('Speech synthesis error:', event.error);
            };

            utterance.onend = () => {
                // Speech completed successfully
            };

            utterance.onstart = () => {
                // Speech started
            };

            // Try to speak
            this.synthesis.speak(utterance);
        } catch (error) {
            console.error('Error creating speech utterance:', error);
        }
    }

    processCommand(command) {
        // Normalize command - remove extra spaces and convert to lowercase
        const normalizedCommand = command.toLowerCase().trim();
        
        // Check if there's a ringing alarm
        const hasRingingAlarm = this.currentAlarm || this.alarms.some(a => a.ringing);
        
        // Stop alarm command - highest priority when alarm is ringing
        if (normalizedCommand.includes('stop')) {
            if (hasRingingAlarm || normalizedCommand.includes('alarm')) {
                this.stopAlarm();
                return;
            }
        }
        
        // Snooze command - works when alarm is ringing
        if (normalizedCommand.includes('snooze')) {
            if (hasRingingAlarm) {
                const minutes = this.extractSnoozeMinutes(normalizedCommand);
                this.snoozeAlarm(minutes);
                return;
            } else {
                this.speak('No alarm is currently ringing to snooze');
                return;
            }
        }
        
        // Set alarm command
        if (normalizedCommand.includes('set alarm') || normalizedCommand.includes('set an alarm')) {
            const timeMatch = this.extractTime(normalizedCommand);
            if (timeMatch) {
                this.setAlarm(timeMatch.hours, timeMatch.minutes, timeMatch.period);
            } else {
                this.speak('I could not understand the time. Please say something like "Set alarm for 7:30 AM"');
            }
            return;
        }
        
        // List alarms command
        if (normalizedCommand.includes('show alarms') || 
            normalizedCommand.includes('what alarms') || 
            normalizedCommand.includes('list alarms') ||
            normalizedCommand.includes('tell me the alarms')) {
            this.listAlarms();
            return;
        }
        
        // If we get here, command wasn't recognized
        this.speak('I did not understand that command. Please try again. Say "Set alarm for [time]", "Snooze", or "Stop alarm".');
    }

    extractTime(command) {
        // Patterns: "7:30 AM", "7 30 AM", "7 AM", "19:30", etc.
        const patterns = [
            /(\d{1,2}):(\d{2})\s*(am|pm)?/i,
            /(\d{1,2})\s+(\d{2})\s*(am|pm)?/i,
            /(\d{1,2})\s*(am|pm)/i,
        ];

        for (const pattern of patterns) {
            const match = command.match(pattern);
            if (match) {
                let hours = parseInt(match[1]);
                let minutes = match[2] ? parseInt(match[2]) : 0;
                const period = match[3] ? match[3].toLowerCase() : null;

                // Convert to 24-hour format
                if (period === 'pm' && hours !== 12) {
                    hours += 12;
                } else if (period === 'am' && hours === 12) {
                    hours = 0;
                }

                // Validate time
                if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
                    return { hours, minutes, period: period || (hours < 12 ? 'am' : 'pm') };
                }
            }
        }

        return null;
    }

    extractSnoozeMinutes(command) {
        const match = command.match(/(\d+)\s*(?:minute|min)/i);
        return match ? parseInt(match[1]) : 5; // Default 5 minutes
    }

    setAlarm(hours, minutes, period) {
        const now = new Date();
        const alarmTime = new Date();
        alarmTime.setHours(hours, minutes, 0, 0);

        // If alarm time has passed today, set for tomorrow
        if (alarmTime <= now) {
            alarmTime.setDate(alarmTime.getDate() + 1);
        }

        const alarm = {
            id: Date.now(),
            time: alarmTime,
            hours: hours,
            minutes: minutes,
            period: period,
            ringing: false
        };

        this.alarms.push(alarm);
        this.updateAlarmsList();
        this.saveAlarms();
        
        const timeString = this.formatAlarmTime(hours, minutes, period);
        this.speak(`Alarm set for ${timeString}`);
    }

    formatAlarmTime(hours, minutes, period) {
        let displayHours = hours;
        if (period) {
            displayHours = hours % 12 || 12;
            return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period.toUpperCase()}`;
        }
        return `${displayHours}:${minutes.toString().padStart(2, '0')}`;
    }

    snoozeAlarm(minutes = 5) {
        // Check if there's a current alarm or any ringing alarm
        let alarmToSnooze = this.currentAlarm;
        if (!alarmToSnooze) {
            alarmToSnooze = this.alarms.find(a => a.ringing);
        }
        
        if (alarmToSnooze) {
            // Stop the current alarm
            this.alarmSound.pause();
            this.alarmSound.currentTime = 0;
            
            // Remove the ringing alarm from the list
            this.alarms = this.alarms.filter(a => a.id !== alarmToSnooze.id);
            this.currentAlarm = null;
            
            // Create snooze alarm
            const now = new Date();
            const snoozeTime = new Date(now.getTime() + minutes * 60000);
            
            const alarm = {
                id: Date.now(),
                time: snoozeTime,
                hours: snoozeTime.getHours(),
                minutes: snoozeTime.getMinutes(),
                period: snoozeTime.getHours() < 12 ? 'am' : 'pm',
                ringing: false
            };

            this.alarms.push(alarm);
            this.updateAlarmsList();
            this.saveAlarms();
            this.speak(`Alarm snoozed for ${minutes} minutes`);
        } else {
            this.speak('No alarm is currently ringing');
        }
    }

    stopAlarm() {
        // Check if there's a current alarm or any ringing alarm
        let alarmToStop = this.currentAlarm;
        if (!alarmToStop) {
            alarmToStop = this.alarms.find(a => a.ringing);
        }
        
        if (alarmToStop) {
            this.alarmSound.pause();
            this.alarmSound.currentTime = 0;
            // Remove the ringing alarm from the list
            this.alarms = this.alarms.filter(a => a.id !== alarmToStop.id);
            this.currentAlarm = null;
            this.updateAlarmsList();
            this.saveAlarms();
            this.speak('Alarm stopped');
        } else {
            this.speak('No alarm is currently ringing');
        }
    }

    deleteAlarm(alarmId) {
        this.alarms = this.alarms.filter(a => a.id !== alarmId);
        this.updateAlarmsList();
        this.saveAlarms();
        this.speak('Alarm deleted');
    }

    saveAlarms() {
        // Save alarms to localStorage (excluding the Date object which can't be serialized)
        const alarmsToSave = this.alarms.map(alarm => ({
            id: alarm.id,
            hours: alarm.hours,
            minutes: alarm.minutes,
            period: alarm.period,
            timeString: alarm.time.toISOString()
        }));
        localStorage.setItem('smartAlarms', JSON.stringify(alarmsToSave));
    }

    loadAlarms() {
        // Load alarms from localStorage
        const savedAlarms = localStorage.getItem('smartAlarms');
        if (savedAlarms) {
            try {
                const alarmsData = JSON.parse(savedAlarms);
                const now = new Date();
                
                this.alarms = alarmsData.map(data => {
                    const alarmTime = new Date(data.timeString);
                    // Only load alarms that haven't passed
                    if (alarmTime > now) {
                        return {
                            id: data.id,
                            time: alarmTime,
                            hours: data.hours,
                            minutes: data.minutes,
                            period: data.period,
                            ringing: false
                        };
                    }
                    return null;
                }).filter(a => a !== null);

                this.updateAlarmsList();
            } catch (e) {
                console.error('Error loading alarms:', e);
            }
        }
    }

    listAlarms() {
        if (this.alarms.length === 0) {
            this.speak('No alarms are set');
            return;
        }

        const alarmText = this.alarms.length === 1 
            ? `You have 1 alarm set for ${this.formatAlarmTime(this.alarms[0].hours, this.alarms[0].minutes, this.alarms[0].period)}`
            : `You have ${this.alarms.length} alarms set`;
        
        this.speak(alarmText);
    }

    checkAlarms() {
        const now = new Date();
        
        for (const alarm of this.alarms) {
            if (!alarm.ringing && 
                alarm.time.getHours() === now.getHours() && 
                alarm.time.getMinutes() === now.getMinutes() &&
                alarm.time.getSeconds() === now.getSeconds()) {
                
                this.triggerAlarm(alarm);
            }
        }
    }

    triggerAlarm(alarm) {
        alarm.ringing = true;
        this.currentAlarm = alarm;
        this.alarmSound.play();
        this.updateAlarmsList();
        this.speak('Wake up! Your alarm is ringing!');
    }

    updateAlarmsList() {
        const alarmsList = document.getElementById('alarmsList');
        
        if (this.alarms.length === 0) {
            alarmsList.innerHTML = '<p class="no-alarms">No alarms set</p>';
            return;
        }

        // Sort alarms by time
        this.alarms.sort((a, b) => a.time - b.time);

        alarmsList.innerHTML = this.alarms.map(alarm => {
            const timeString = this.formatAlarmTime(alarm.hours, alarm.minutes, alarm.period);
            const status = alarm.ringing ? 'Ringing!' : 'Active';
            const ringingClass = alarm.ringing ? 'ringing' : '';
            
            // Calculate time until alarm
            const now = new Date();
            const timeUntil = alarm.time - now;
            const hoursUntil = Math.floor(timeUntil / (1000 * 60 * 60));
            const minutesUntil = Math.floor((timeUntil % (1000 * 60 * 60)) / (1000 * 60));
            let timeUntilText = '';
            if (timeUntil > 0) {
                if (hoursUntil > 0) {
                    timeUntilText = `in ${hoursUntil}h ${minutesUntil}m`;
                } else {
                    timeUntilText = `in ${minutesUntil}m`;
                }
            }
            
            return `
                <div class="alarm-item ${ringingClass}">
                    <div>
                        <div class="alarm-time">${timeString}</div>
                        <div class="alarm-status">${status} ${timeUntilText ? `• ${timeUntilText}` : ''}</div>
                    </div>
                    <div class="alarm-actions">
                        ${alarm.ringing ? `
                            <button class="btn-small btn-snooze" onclick="alarmClock.snoozeAlarm()">Snooze</button>
                            <button class="btn-small btn-stop" onclick="alarmClock.stopAlarm()">Stop</button>
                        ` : `
                            <button class="btn-small btn-delete" onclick="alarmClock.deleteAlarm(${alarm.id})" title="Delete alarm">×</button>
                        `}
                    </div>
                </div>
            `;
        }).join('');
    }

    updateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', { 
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        const dateString = now.toLocaleDateString('en-US', { 
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        document.getElementById('currentTime').textContent = timeString;
        document.getElementById('currentDate').textContent = dateString;
    }
}

// Initialize the alarm clock when the page loads
let alarmClock;
window.addEventListener('DOMContentLoaded', () => {
    alarmClock = new SmartAlarmClock();
    
    // Check if speech recognition is available and show status
    if (!alarmClock.recognition) {
        const voiceStatus = document.getElementById('voiceStatus');
        if (voiceStatus) {
            voiceStatus.textContent = 'Voice recognition not available - Use Chrome or Edge';
            voiceStatus.style.color = '#f44336';
        }
    }
});
document.addEventListener("DOMContentLoaded", () => {
    renderCalendar();
    // your existing code for time, alarms, voice, etc. can also be here
});

function renderCalendar() {
    const monthYearEl = document.getElementById("calendarMonthYear");
    const gridEl = document.getElementById("calendarGrid");
    if (!monthYearEl || !gridEl) return;

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth(); // 0 - 11

    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    monthYearEl.textContent = `${monthNames[month]} ${year}`;

    // Clear previous content
    gridEl.innerHTML = "";

    // Day names (starting Monday)
    const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    dayNames.forEach(d => {
        const el = document.createElement("div");
        el.className = "calendar-day-name";
        el.textContent = d;
        gridEl.appendChild(el);
    });

    // First day of month (0=Sun..6=Sat) but we want Monday as first column
    const firstDay = new Date(year, month, 1);
    let startDay = firstDay.getDay(); // 0 (Sun) - 6 (Sat)
    // Convert to Monday-based index: 0=Mon...6=Sun
    startDay = (startDay + 6) % 7;

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Empty cells before first day
    for (let i = 0; i < startDay; i++) {
        const emptyCell = document.createElement("div");
        emptyCell.className = "calendar-day empty";
        gridEl.appendChild(emptyCell);
    }

    // Fill days
    for (let day = 1; day <= daysInMonth; day++) {
        const cell = document.createElement("div");
        cell.className = "calendar-day";
        cell.textContent = day;

        // Highlight today
        if (
            day === now.getDate() &&
            year === now.getFullYear() &&
            month === now.getMonth()
        ) {
            cell.classList.add("today");
        }

        gridEl.appendChild(cell);
    }
}

