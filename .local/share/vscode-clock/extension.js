// Clock: HH:MM at the right end of the status bar. Hovering shows this month's calendar
// (Monday first, ISO week numbers, today in brackets); clicking opens Google Calendar.
const vscode = require('vscode');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const CALENDAR_URL = 'https://calendar.google.com/';
// open-url opens the link in Chrome and brings Chrome to the front; without it the new tab
// can stay behind other windows.
const OPEN_URL = path.join(os.homedir(), '.bin', 'open-url');

function pad(n) {
    return String(n).padStart(2, '0');
}

function isoWeek(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const day = d.getUTCDay() || 7; // Monday 1 … Sunday 7
    d.setUTCDate(d.getUTCDate() + 4 - day); // the Thursday of this week decides the year
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

// A month as monospace text. Each day takes 4 characters so "[ 9]" lines up with " 10 ".
function monthCalendar(today) {
    const year = today.getFullYear();
    const month = today.getMonth();
    const title = today.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    const header = 'Wk   Mo  Tu  We  Th  Fr  Sa  Su';
    const lines = [' '.repeat(Math.floor((header.length - title.length) / 2)) + title, header];

    const first = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let weekday = (first.getDay() + 6) % 7; // Monday 0 … Sunday 6
    let line = pad(isoWeek(first)) + '  ' + '    '.repeat(weekday);

    for (let day = 1; day <= daysInMonth; day++) {
        const text = String(day).padStart(2, ' ');
        line += day === today.getDate() ? '[' + text + ']' : ' ' + text + ' ';
        weekday++;
        if (weekday === 7 && day < daysInMonth) {
            lines.push(line.trimEnd());
            line = pad(isoWeek(new Date(year, month, day + 1))) + '  ';
            weekday = 0;
        }
    }
    lines.push(line.trimEnd());
    return lines.join('\n');
}

function openCalendar() {
    if (fs.existsSync(OPEN_URL)) {
        spawn(OPEN_URL, [CALENDAR_URL], { detached: true, stdio: 'ignore' }).unref();
    } else {
        vscode.env.openExternal(vscode.Uri.parse(CALENDAR_URL));
    }
}

function activate(context) {
    // Right-aligned items are placed by priority, highest first; a very low one puts the
    // clock at the right end.
    const item = vscode.window.createStatusBarItem('clock', vscode.StatusBarAlignment.Right, -1000);
    item.name = 'Clock';
    item.command = 'clock.openCalendar';

    let shownMinute = '';
    let shownDay = '';
    function update() {
        const now = new Date();
        const minute = pad(now.getHours()) + ':' + pad(now.getMinutes());
        if (minute !== shownMinute) {
            item.text = minute;
            shownMinute = minute;
        }
        const day = now.toDateString();
        if (day !== shownDay) {
            const tooltip = new vscode.MarkdownString();
            tooltip.appendCodeblock(monthCalendar(now), 'text');
            tooltip.appendMarkdown('Click to open Google Calendar');
            item.tooltip = tooltip;
            shownDay = day;
        }
    }

    // Checked every second rather than once a minute: after the computer wakes from sleep
    // the time is right at once, instead of when a long timer would have fired.
    update();
    const timer = setInterval(update, 1000);
    item.show();

    context.subscriptions.push(
        item,
        vscode.commands.registerCommand('clock.openCalendar', openCalendar),
        { dispose: () => clearInterval(timer) },
    );
}

function deactivate() {}

module.exports = { activate, deactivate };
