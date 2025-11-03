<?php
// Basic index page for Digital Clock & Timer with history
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Digital Clock & Timer</title>
  <link rel="stylesheet" href="assets/css/style.css" />
</head>
<body>
  <main class="container">
    <h1>Digital Clock & Timer</h1>

    <section class="panel">
      <h2>Digital Clock</h2>
      <div id="clock" class="display">--:--:--</div>
      <div class="save-row" style="margin-top:12px;">
        <label for="timezoneSelect" style="align-self:center;">Timezone:</label>
        <select id="timezoneSelect" style="flex:1; max-width:420px;"></select>
      </div>
    </section>

    <section class="panel">
      <h2>Timer</h2>
      <div id="timerDisplay" class="display">00:00:00</div>
      <div class="controls">
        <button id="startBtn">Start</button>
        <button id="pauseBtn" disabled>Pause</button>
        <button id="stopBtn" disabled>Stop</button>
        <button id="resetBtn" disabled>Reset</button>
      </div>
      <div class="save-row">
        <input id="labelInput" type="text" placeholder="Session label (optional)" />
        <button id="saveBtn" disabled>Save Session</button>
      </div>
      <div id="status" class="status" aria-live="polite"></div>
    </section>

    <section class="panel">
      <h2>Alarm (Daily)</h2>
      <div class="save-row">
        <input id="alarmLabel" type="text" placeholder="Alarm label (optional)" />
        <input id="alarmTime" type="time" step="1" />
        <button id="addAlarmBtn">Add Alarm</button>
      </div>
      <div class="save-row">
        <button id="stopAlarmBtn" class="action-btn" style="display:none;background:#b45309;border-color:#d97706;">Stop Alarm</button>
        <div id="alarmStatus" class="status"></div>
      </div>
      <div class="table-wrapper" style="margin-top:12px;">
        <table id="alarmsTable">
          <thead>
            <tr>
              <th>Time</th>
              <th>Label</th>
              <th>Enabled</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody></tbody>
        </table>
      </div>
    </section>

    <section class="panel">
      <h2>Countdown to Time</h2>
      <div id="countdownDisplay" class="display">--:--:--</div>
      <div class="save-row">
        <input id="countdownTime" type="time" step="1" />
        <button id="startCountdownBtn">Start Countdown</button>
        <button id="stopCountdownBtn" disabled>Stop</button>
      </div>
      <div id="countdownStatus" class="status"></div>
    </section>

    <section class="panel">
      <h2>Saved Sessions</h2>
      <div class="table-wrapper">
        <table id="historyTable">
          <thead>
            <tr>
              <th>ID</th>
              <th>Label</th>
              <th>Duration</th>
              <th>Created</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody></tbody>
        </table>
      </div>
    </section>
  </main>

  <script>
    window.APP_CONFIG = { apiBase: 'api' };
  </script>
  <script src="assets/js/app.js"></script>
</body>
</html>
