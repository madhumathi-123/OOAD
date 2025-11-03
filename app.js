(function(){
  const clockEl = document.getElementById('clock');
  const timerEl = document.getElementById('timerDisplay');
  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const stopBtn = document.getElementById('stopBtn');
  const resetBtn = document.getElementById('resetBtn');
  const saveBtn = document.getElementById('saveBtn');
  const labelInput = document.getElementById('labelInput');
  const statusEl = document.getElementById('status');
  // Alarm & Countdown elements
  const alarmLabel = document.getElementById('alarmLabel');
  const alarmTime = document.getElementById('alarmTime');
  const addAlarmBtn = document.getElementById('addAlarmBtn');
  const alarmsTable = document.getElementById('alarmsTable');
  const countdownDisplay = document.getElementById('countdownDisplay');
  const countdownTime = document.getElementById('countdownTime');
  const startCountdownBtn = document.getElementById('startCountdownBtn');
  const stopCountdownBtn = document.getElementById('stopCountdownBtn');
  const countdownStatus = document.getElementById('countdownStatus');
  const stopAlarmBtn = document.getElementById('stopAlarmBtn');
  const alarmStatus = document.getElementById('alarmStatus');

  const apiBase = (window.APP_CONFIG && window.APP_CONFIG.apiBase) || 'api';

  // Digital clock
  // Timezone support
  const tzSelect = document.getElementById('timezoneSelect');
  const TZ_KEY = 'selected_timezone_v1';
  function getTimeZones(){
    try{
      if(Intl.supportedValuesOf){
        const list = Intl.supportedValuesOf('timeZone');
        return Array.from(new Set(list)).sort((a,b)=>a.localeCompare(b));
      }
    }catch(_){/* ignore */}
    // Fallback minimal list if supportedValuesOf is missing
    return [
      'UTC','Africa/Abidjan','Africa/Accra','Africa/Cairo','Africa/Johannesburg','America/Argentina/Buenos_Aires','America/Chicago','America/Denver','America/Los_Angeles','America/New_York','America/Sao_Paulo','Asia/Almaty','Asia/Baghdad','Asia/Bangkok','Asia/Colombo','Asia/Dubai','Asia/Hong_Kong','Asia/Jakarta','Asia/Karachi','Asia/Kathmandu','Asia/Kolkata','Asia/Kuala_Lumpur','Asia/Makassar','Asia/Manila','Asia/Qatar','Asia/Riyadh','Asia/Seoul','Asia/Shanghai','Asia/Singapore','Asia/Taipei','Asia/Tehran','Asia/Tokyo','Australia/Adelaide','Australia/Brisbane','Australia/Sydney','Europe/Amsterdam','Europe/Athens','Europe/Berlin','Europe/Helsinki','Europe/Istanbul','Europe/Lisbon','Europe/London','Europe/Madrid','Europe/Moscow','Europe/Paris','Europe/Rome','Pacific/Auckland','Pacific/Fiji']
      .sort((a,b)=>a.localeCompare(b));
  }
  function populateTimezones(){
    if(!tzSelect) return;
    const zones = getTimeZones();
    const saved = localStorage.getItem(TZ_KEY) || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    tzSelect.innerHTML = zones.map(z=>`<option value="${z}">${z}</option>`).join('');
    if(zones.includes(saved)) tzSelect.value = saved; else tzSelect.value = 'UTC';
    tzSelect.addEventListener('change', ()=>{
      localStorage.setItem(TZ_KEY, tzSelect.value);
      updateClock(true);
    });
  }
  populateTimezones();

  function currentTimeFormatter(){
    const tz = (tzSelect && tzSelect.value) || localStorage.getItem(TZ_KEY) || 'UTC';
    return new Intl.DateTimeFormat([], { hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false, timeZone: tz });
  }
  function updateClock(force){
    const now = new Date();
    const fmt = currentTimeFormatter();
    const parts = fmt.formatToParts(now);
    const h = parts.find(p=>p.type==='hour').value;
    const m = parts.find(p=>p.type==='minute').value;
    const s = parts.find(p=>p.type==='second').value;
    clockEl.textContent = `${h}:${m}:${s}`;
  }
  updateClock(true);
  setInterval(updateClock, 1000);

  // Timer
  let running = false;
  let elapsedMs = 0;
  let lastTick = 0;
  let rafId = null;

  function fmt(ms){
    const totalSeconds = Math.floor(ms/1000);
    const hh = Math.floor(totalSeconds/3600);
    const mm = Math.floor((totalSeconds%3600)/60);
    const ss = totalSeconds%60;
    return `${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;
  }

  function render(){ timerEl.textContent = fmt(elapsedMs); }
  render();

  function loop(ts){
    if(!running){ return; }
    if(lastTick===0) lastTick = ts;
    const d = ts - lastTick;
    lastTick = ts;
    elapsedMs += d;
    render();
    rafId = requestAnimationFrame(loop);
  }

  function start(){
    if(running) return;
    running = true;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    if(stopBtn) stopBtn.disabled = false;
    resetBtn.disabled = false;
    saveBtn.disabled = false;
    lastTick = 0;
    rafId = requestAnimationFrame(loop);
  }

  function pause(){
    running = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    if(stopBtn) stopBtn.disabled = true;
    cancelAnimationFrame(rafId);
  }

  function reset(){
    running = false;
    elapsedMs = 0;
    lastTick = 0;
    render();
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    if(stopBtn) stopBtn.disabled = true;
    resetBtn.disabled = true;
    saveBtn.disabled = true;
  }
  function stop(){ pause(); }

  async function save(){
    if(elapsedMs<=0){
      statusEl.textContent = 'Nothing to save yet.';
      return;
    }
    const durationSeconds = Math.floor(elapsedMs/1000);
    const label = labelInput.value.trim();
    statusEl.textContent = 'Saving...';
    try{
      const res = await fetch(`${apiBase}/timers.php`,{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({label, durationSeconds})
      });
      const data = await res.json();
      if(!res.ok){ throw new Error(data.message||'Error'); }
      statusEl.textContent = 'Saved!';
      labelInput.value = '';
      await loadHistory();
    }catch(e){
      statusEl.textContent = 'Save failed: '+e.message;
    }
  }

  async function loadHistory(){
    const tbody = document.querySelector('#historyTable tbody');
    tbody.innerHTML='';
    try{
      const res = await fetch(`${apiBase}/timers.php`);
      const data = await res.json();
      if(!Array.isArray(data)) throw new Error('Invalid data');
      for(const row of data){
        const tr = document.createElement('tr');
        const dur = fmt(row.duration_seconds*1000);
        tr.innerHTML = `
          <td>${row.id}</td>
          <td>${row.label?escapeHtml(row.label):''}</td>
          <td>${dur}</td>
          <td>${row.created_at}</td>
          <td><button class="action-btn" data-id="${row.id}">Delete</button></td>
        `;
        tbody.appendChild(tr);
      }
    }catch(e){
      statusEl.textContent = 'Load history failed: '+e.message;
    }
  }

  function escapeHtml(str){
    return str.replace(/[&<>"]+/g, s=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[s]));
  }

  async function onTableClick(e){
    const btn = e.target.closest('button.action-btn');
    if(!btn) return;
    const id = btn.getAttribute('data-id');
    if(!confirm('Delete this session?')) return;
    try{
      const res = await fetch(`${apiBase}/timers.php?id=${encodeURIComponent(id)}`,{method:'DELETE'});
      const data = await res.json();
      if(!res.ok){ throw new Error(data.message||'Error'); }
      await loadHistory();
    }catch(err){
      statusEl.textContent = 'Delete failed: '+err.message;
    }
  }

  startBtn.addEventListener('click', start);
  pauseBtn.addEventListener('click', pause);
  if(stopBtn) stopBtn.addEventListener('click', stop);
  resetBtn.addEventListener('click', reset);
  saveBtn.addEventListener('click', save);
  document.getElementById('historyTable').addEventListener('click', onTableClick);

  loadHistory();

  // ===== Alarm (Daily) =====
  const ALARMS_KEY = 'alarms_v1';
  let alarms = loadAlarms();
  let lastFiredById = {}; // id -> YYYY-MM-DD

  function loadAlarms(){
    try { return JSON.parse(localStorage.getItem(ALARMS_KEY)) || []; }
    catch(_){ return []; }
  }
  function saveAlarms(){ localStorage.setItem(ALARMS_KEY, JSON.stringify(alarms)); }

  function renderAlarms(){
    const tbody = alarmsTable.querySelector('tbody');
    tbody.innerHTML = '';
    for(const a of alarms){
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${a.time}</td>
        <td>${a.label?escapeHtml(a.label):''}</td>
        <td><input type="checkbox" data-id="${a.id}" class="alarm-toggle" ${a.enabled? 'checked':''}></td>
        <td><button class="action-btn alarm-del" data-id="${a.id}">Delete</button></td>
      `;
      tbody.appendChild(tr);
    }
  }
  renderAlarms();

  function validTimeStr(t){ return /^\d{2}:\d{2}(:\d{2})?$/.test(t); }
  function parseTime(t){
    if(!validTimeStr(t)) return null;
    const parts = t.split(':').map(x=>parseInt(x,10));
    const [h,m,s] = [parts[0], parts[1], parts[2]??0];
    if(h<0||h>23||m<0||m>59||s<0||s>59) return null;
    return {h,m,s};
  }
  function makeId(){ return Math.random().toString(36).slice(2,9); }

  function onAddAlarm(){
    const t = (alarmTime.value||'').trim();
    if(!validTimeStr(t)) { alert('Please pick a time (HH:MM) or (HH:MM:SS).'); return; }
    const p = parseTime(t);
    const norm = `${String(p.h).padStart(2,'0')}:${String(p.m).padStart(2,'0')}` + (p.s?`:${String(p.s).padStart(2,'0')}`:'');
    alarms.push({ id: makeId(), time: norm, label: alarmLabel.value.trim(), enabled: true });
    saveAlarms();
    alarmLabel.value='';
    renderAlarms();
  }
  if(addAlarmBtn) addAlarmBtn.addEventListener('click', onAddAlarm);

  if(alarmsTable){
    alarmsTable.addEventListener('change', (e)=>{
      const chk = e.target.closest('.alarm-toggle');
      if(!chk) return;
      const id = chk.getAttribute('data-id');
      const a = alarms.find(x=>x.id===id);
      if(a){ a.enabled = !!chk.checked; saveAlarms(); }
    });
    alarmsTable.addEventListener('click', (e)=>{
      const btn = e.target.closest('.alarm-del');
      if(!btn) return;
      const id = btn.getAttribute('data-id');
      alarms = alarms.filter(x=>x.id!==id);
      saveAlarms();
      renderAlarms();
    });
  }

  function todayStr(d){
    const y=d.getFullYear(); const m=String(d.getMonth()+1).padStart(2,'0'); const day=String(d.getDate()).padStart(2,'0');
    return `${y}-${m}-${day}`;
  }

  let alarmLoop = null; // interval id for looping tone
  let alarmAudioCtx = null, alarmOsc = null, alarmGain = null;
  let alarmRinging = false;

  function startAlarmSound(message){
    // Visual
    if(stopAlarmBtn){ stopAlarmBtn.style.display = 'inline-block'; }
    if(alarmStatus){ alarmStatus.textContent = message + ' (ringing)'; }
    alarmRinging = true;
    // Audio: loop a simple pattern using WebAudio
    try{
      alarmAudioCtx = new (window.AudioContext||window.webkitAudioContext)();
      alarmOsc = alarmAudioCtx.createOscillator();
      alarmGain = alarmAudioCtx.createGain();
      alarmOsc.type = 'square';
      alarmOsc.frequency.value = 880;
      alarmOsc.connect(alarmGain); alarmGain.connect(alarmAudioCtx.destination);
      alarmGain.gain.value = 0;
      alarmOsc.start();
      let high = true;
      if(alarmLoop) clearInterval(alarmLoop);
      alarmLoop = setInterval(()=>{
        if(!alarmAudioCtx) return;
        // toggle volume and frequency for a siren-like pattern
        high = !high;
        alarmOsc.frequency.setValueAtTime(high?880:660, alarmAudioCtx.currentTime);
        alarmGain.gain.cancelScheduledValues(alarmAudioCtx.currentTime);
        alarmGain.gain.setValueAtTime(0.0001, alarmAudioCtx.currentTime);
        alarmGain.gain.exponentialRampToValueAtTime(0.25, alarmAudioCtx.currentTime+0.02);
        alarmGain.gain.exponentialRampToValueAtTime(0.0001, alarmAudioCtx.currentTime+0.45);
      }, 500);
    }catch(_){
      // fallback beep
      try{ notify(message); }catch(e){}
    }
  }

  function stopAlarmSound(){
    if(alarmLoop){ clearInterval(alarmLoop); alarmLoop = null; }
    try{
      if(alarmOsc){ alarmOsc.stop(); }
      if(alarmAudioCtx){ alarmAudioCtx.close(); }
    }catch(_){/* */}
    alarmOsc = null; alarmGain = null; alarmAudioCtx = null;
    alarmRinging = false;
    if(stopAlarmBtn){ stopAlarmBtn.style.display = 'none'; }
    if(alarmStatus){ alarmStatus.textContent = ''; }
  }

  function maybeFireAlarms(){
    const now = new Date();
    const hh = String(now.getHours()).padStart(2,'0');
    const mm = String(now.getMinutes()).padStart(2,'0');
    const ss = now.getSeconds();
    const curMin = `${hh}:${mm}`;
    const curFull = `${curMin}:${String(ss).padStart(2,'0')}`;
    const tstr = todayStr(now);
    for(const a of alarms){
      if(!a.enabled) continue;
      if((a.time.length===5 && a.time === curMin && ss === 0) ||
         (a.time.length===8 && a.time === curFull)){
        if(lastFiredById[a.id] !== tstr){
          lastFiredById[a.id] = tstr;
          const msg = `Alarm: ${a.label||a.time}`;
          notify(msg);
          startAlarmSound(msg);
        }
      }
    }
  }
  setInterval(maybeFireAlarms, 1000);

  // ===== Countdown to Time =====
  let countdownActive = false;
  let countdownRaf = null; // legacy
  let countdownInt = null;
  let countdownTarget = null; // Date

  function startCountdown(){
    const t = (countdownTime.value||'').trim();
    const p = parseTime(t);
    if(!p) { alert('Enter a duration (HH:MM or HH:MM:SS).'); return; }
    const durationMs = ((p.h*3600) + (p.m*60) + (p.s||0)) * 1000;
    if(durationMs <= 0){ alert('Duration must be greater than 0.'); return; }
    const now = new Date();
    countdownTarget = new Date(now.getTime() + durationMs);
    countdownActive = true;
    startCountdownBtn.disabled = true;
    stopCountdownBtn.disabled = false;
    tickCountdown();
    if(countdownInt) clearInterval(countdownInt);
    countdownInt = setInterval(tickCountdown, 250); // robust in background
  }

  function stopCountdown(){
    countdownActive = false;
    startCountdownBtn.disabled = false;
    stopCountdownBtn.disabled = true;
    if(countdownRaf) cancelAnimationFrame(countdownRaf);
    if(countdownInt) clearInterval(countdownInt);
  }

  function fmtHMS(ms){
    const total = Math.max(0, Math.floor(ms/1000));
    const h = Math.floor(total/3600);
    const m = Math.floor((total%3600)/60);
    const s = total%60;
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  }

  function tickCountdown(){
    if(!countdownActive) return;
    const now = new Date();
    const ms = countdownTarget - now;
    countdownDisplay.textContent = fmtHMS(ms);
    if(ms <= 0){
      countdownDisplay.textContent = '00:00:00';
      countdownStatus.textContent = 'Countdown finished!';
      notify('Countdown finished');
      stopCountdown();
      return;
    }
    // keep RAF for smoothness when tab is active
    countdownRaf = requestAnimationFrame(tickCountdown);
  }

  if(startCountdownBtn) startCountdownBtn.addEventListener('click', startCountdown);
  if(stopCountdownBtn) stopCountdownBtn.addEventListener('click', stopCountdown);
  if(stopAlarmBtn) stopAlarmBtn.addEventListener('click', stopAlarmSound);

  // ===== Notification sound =====
  function notify(message){
    try{ playBeep(); }catch(_){ /* ignore */ }
    if(window.Notification && Notification.permission === 'granted'){
      new Notification(message);
    } else if(window.Notification && Notification.permission !== 'denied'){
      Notification.requestPermission().then(p=>{ if(p==='granted') new Notification(message); });
    }
    alert(message);
  }

  function playBeep(){
    const ctx = new (window.AudioContext||window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = 880;
    o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
    o.start();
    o.stop(ctx.currentTime + 0.65);
  }
})();
