# Smart Alarm Clock

A voice-controlled smart alarm clock application that allows you to set, snooze, and stop alarms using voice commands.

## Features

- 🎤 **Voice Control - Set alarms using voice commands
- ⏰ **Multiple Alarms** - Set and manage multiple alarms
- 🔄 **Snooze Functionality** - Snooze alarms with voice commands
- 🛑 **Stop Alarms** - Stop ringing alarms with voice
- 🔊 **Audio Feedback** - Text-to-speech confirmation of your commands
- 🎨 **Modern UI** - Beautiful, responsive design

## How to Use

1. **Open the Application**
   - Simply open `index.html` in a modern web browser (Chrome or Edge recommended for best speech recognition support)

2. **Set an Alarm**
   - Click the microphone button
   - Say: "Set alarm for [time]" 
   - Examples:
     - "Set alarm for 7:30 AM"
     - "Set alarm for 9:15 PM"
     - "Set alarm for 14:30" (24-hour format)

3. **Snooze an Alarm**
   - When an alarm is ringing, click the microphone button
   - Say: "Snooze" or "Snooze for [minutes]"
   - Examples:
     - "Snooze" (defaults to 5 minutes)
     - "Snooze for 10 minutes"

4. **Stop an Alarm**
   - When an alarm is ringing, click the microphone button
   - Say: "Stop alarm" or "Stop"

5. **List Alarms**
   - Click the microphone button
   - Say: "Show alarms" or "What alarms are set"

## Browser Requirements

- **Chrome** (recommended) - Full support for Web Speech API
- **Edge** - Full support for Web Speech API
- **Firefox** - Limited support (may not work)
- **Safari** - Limited support (may not work)

## Voice Commands Reference

| Command | Example |
|---------|---------|
| Set alarm | "Set alarm for 7:30 AM" |
| Snooze | "Snooze" or "Snooze for 10 minutes" |
| Stop alarm | "Stop alarm" or "Stop" |
| List alarms | "Show alarms" or "What alarms are set" |

## Technical Details

- Built with vanilla JavaScript (no frameworks required)
- Uses Web Speech API for voice recognition
- Uses Web Speech API for text-to-speech feedback
- Responsive design that works on desktop and mobile
- No server required - runs entirely in the browser

## Notes

- The app requires microphone permissions from your browser
- For best results, use in a quiet environment
- The alarm sound will play when an alarm triggers
- Alarms automatically adjust to the next day if the time has already passed

## Troubleshooting

- **Microphone not working**: Check browser permissions and allow microphone access
- **Voice recognition not working**: Try using Chrome or Edge browser
- **Alarm not ringing**: Check that your browser allows audio playback
- **Commands not recognized**: Speak clearly and use the exact phrases shown in the instructions

Enjoy your smart alarm clock! 🎉

