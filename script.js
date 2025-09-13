/***********************
 * AirBright LDN – JS
 ***********************/

/* ---------- Live Ticker on Home ---------- */
const tickerMsgs = [
  "🎯 312 students pledged a 7-day quit this month.",
  "💷 Average saver: £10.50/week — that’s £546/year!",
  "💚 Less vaping = less NHS pressure. Small actions, big gains.",
  "🏫 School challenges launching this term — ask your head of year."
];
let tIndex = 0;
function rotateTicker() {
  const el = document.getElementById('tickerText');
  if (!el) return;
  el.textContent = tickerMsgs[tIndex];
  tIndex = (tIndex + 1) % tickerMsgs.length;
}
setInterval(rotateTicker, 3500);
rotateTicker();

/* ---------- Cost Calculator (Home) ---------- */
const costForm = document.getElementById('costForm');
if (costForm) {
  costForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const weekly = parseFloat(document.getElementById('spendPerWeek').value || 0);
    const daysQuit = parseInt(document.getElementById('daysQuit').value || 0, 10);
    const monthly = weekly * 4.345;
    const yearly = weekly * 52;
    const savedSoFar = (weekly/7) * daysQuit;

    const out = `
      💷 Weekly: £${weekly.toFixed(2)}<br>
      📅 Monthly: ~£${monthly.toFixed(2)}<br>
      🗓️ Yearly: ~£${yearly.toFixed(2)}<br>
      ✅ Estimated saved so far: £${savedSoFar.toFixed(2)}
    `;
    const box = document.getElementById('calcResult');
    box.innerHTML = out;
  });
}

/* ---------- Services Finder (Services page) ---------- */
/* Sample dataset (no external API needed) */
const HELP_DATA = [
  { name:"Lewisham NHS Stop Smoking", borough:"Lewisham", type:"nhs", status:"Open", url:"#"},
  { name:"Camden Youth Health Hub", borough:"Camden", type:"youth", status:"Open", url:"#"},
  { name:"Islington Stop Smoking", borough:"Islington", type:"nhs", status:"Limited", url:"#"},
  { name:"London Online Coach", borough:"Online", type:"online", status:"Open", url:"#"},
  { name:"Southwark Youth Club", borough:"Southwark", type:"youth", status:"Closed", url:"#"},
];

const searchBtn = document.getElementById('searchHelp');
if (searchBtn) {
  searchBtn.addEventListener('click', () => {
    const area = (document.getElementById('borough').value || '').trim().toLowerCase();
    const type = document.getElementById('helpType').value;
    const results = document.getElementById('helpResults');
    results.innerHTML = '';

    const filtered = HELP_DATA.filter(item => {
      const areaOK = !area || item.borough.toLowerCase().includes(area);
      const typeOK = type === 'all' || item.type === type;
      return areaOK && typeOK;
    });

    if (!filtered.length) {
      results.innerHTML = `<p>No matches yet — try a different area or type.</p>`;
      return;
    }

    filtered.forEach(item => {
      const card = document.createElement('div');
      card.className = 'card';

      const statusClass =
        item.status === 'Open' ? 'status-ok'
        : item.status === 'Limited' ? 'status-warn'
        : 'status-bad';

      card.innerHTML = `
        <h3>${item.name}</h3>
        <p><strong>Borough:</strong> ${item.borough}</p>
        <p><strong>Type:</strong> ${item.type.toUpperCase()}</p>
        <p><span class="status-badge ${statusClass}">${item.status}</span></p>
        <a class="btn" href="${item.url}">Visit</a>
      `;
      results.appendChild(card);
    });
  });
}

/* ---------- Pledge Tracker (Pledge page) ---------- */
const pledgeForm = document.getElementById('pledgeForm');
const pledgeStatus = document.getElementById('pledgeStatus');
const markDayBtn = document.getElementById('markDay');
const downloadPlanBtn = document.getElementById('downloadPlan');
const resetPledgeBtn = document.getElementById('resetPledge');

function loadPledge() {
  const data = JSON.parse(localStorage.getItem('airbrightPledge') || 'null');
  if (data) {
    pledgeStatus.textContent = `Hi ${data.name}! Streak: ${data.streak}/7 — started ${data.date}.`;
    markDayBtn.disabled = false;
    downloadPlanBtn.disabled = false;
    resetPledgeBtn.disabled = false;
  }
}
if (pledgeForm) {
  pledgeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('pledgeName').value.trim();
    const date = document.getElementById('pledgeDate').value;
    const pledge = { name, date, streak: 0 };
    localStorage.setItem('airbrightPledge', JSON.stringify(pledge));
    pledgeStatus.textContent = `Hi ${name}! Streak: 0/7 — started ${date}.`;
    markDayBtn.disabled = false;
    downloadPlanBtn.disabled = false;
    resetPledgeBtn.disabled = false;
  });
}
if (markDayBtn) {
  markDayBtn.addEventListener('click', () => {
    const data = JSON.parse(localStorage.getItem('airbrightPledge') || 'null');
    if (!data) return;
    data.streak = Math.min(7, data.streak + 1);
    localStorage.setItem('airbrightPledge', JSON.stringify(data));
    pledgeStatus.textContent = `Hi ${data.name}! Streak: ${data.streak}/7 — started ${data.date}.`;
    // also push anonymized to dashboard totals
    addWeeklyPledges(1);
  });
}
if (downloadPlanBtn) {
  downloadPlanBtn.addEventListener('click', () => {
    const data = JSON.parse(localStorage.getItem('airbrightPledge') || 'null');
    const name = data?.name || 'Friend';
    const txt = `AirBright LDN – 7-Day Quit Plan\n\nName: ${name}\nStart: ${data?.date || 'N/A'}\n\nDaily Tools:\n1) Replace trigger with walk/gum\n2) Text buddy for check-in\n3) Add £1 to goal jar\n4) Sleep + water targets\n\nRewards:\n• Day 3: small treat\n• Day 7: bigger treat\n\nYou’ve got this!`;
    const blob = new Blob([txt], {type:'text/plain'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'AirBright-7Day-Plan.txt';
    a.click();
    URL.revokeObjectURL(a.href);
  });
}
if (resetPledgeBtn) {
  resetPledgeBtn.addEventListener('click', () => {
    localStorage.removeItem('airbrightPledge');
    pledgeStatus.textContent = 'No active pledge yet.';
    markDayBtn.disabled = true;
    downloadPlanBtn.disabled = true;
    resetPledgeBtn.disabled = true;
  });
}
if (pledgeStatus) loadPledge();

/* ---------- Quiz (Pledge page) ---------- */
let quizScore = 0;
const quizScoreEl = document.getElementById('quizScore');
document.querySelectorAll('.quiz-btn')?.forEach(btn => {
  btn.addEventListener('click', () => {
    const correct = btn.dataset.a === 'true';
    // Q1 correct should be "Myth" (false), Q2 correct "Fact" (true), Q3 correct "Fact" (true)
    // We encoded: true/false as buttons but interpret as "button label is correct?"
    // Easier: derive by question number
    const q = btn.dataset.q;
    const label = btn.textContent.trim().toLowerCase();
    let isRight = false;
    if (q === '1') isRight = (label === 'myth');
    if (q === '2') isRight = (label === 'fact');
    if (q === '3') isRight = (label === 'fact');

    btn.closest('.btn-row').querySelectorAll('button').forEach(b => b.disabled = true);
    if (isRight) {
      quizScore++;
      btn.classList.add('correct');
    } else {
      btn.classList.add('wrong');
    }
    quizScoreEl.textContent = `Score: ${quizScore}/3`;
    if (quizScore === 3) {
      // Add to anonymized impact for dashboard
      addWeeklyPledges(0); // no pledges, but we could log learning completion
    }
  });
});

/* ---------- Dashboard (Leaderboard + Canvas Chart) ---------- */
function getLeaderboard(){
  return JSON.parse(localStorage.getItem('airbrightLeaderboard') || '[]');
}
function setLeaderboard(list){
  localStorage.setItem('airbrightLeaderboard', JSON.stringify(list));
}
function renderLeaderboard(){
  const el = document.getElementById('leaderboard');
  if (!el) return;
  const list = getLeaderboard().sort((a,b)=>b.pledges - a.pledges).slice(0,10);
  el.innerHTML = '';
  list.forEach(item => {
    const li = document.createElement('li');
    li.textContent = `${item.school} — ${item.pledges} pledges`;
    el.appendChild(li);
  });
}
const schoolForm = document.getElementById('schoolForm');
if (schoolForm){
  schoolForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const school = document.getElementById('schoolName').value.trim();
    const pledges = parseInt(document.getElementById('newPledges').value || '0', 10);
    const list = getLeaderboard();
    const found = list.find(x => x.school.toLowerCase() === school.toLowerCase());
    if (found) found.pledges += pledges; else list.push({school, pledges});
    setLeaderboard(list);
    renderLeaderboard();
    updateChart(pledges);
    schoolForm.reset();
  });
}
renderLeaderboard();

/* Weekly pledges time-series (for the canvas chart) */
function getSeries(){
  return JSON.parse(localStorage.getItem('airbrightSeries') || '[0,0,0,0,0,0,0,0,0,0,0,0]');
}
function setSeries(arr){
  localStorage.setItem('airbrightSeries', JSON.stringify(arr));
}
function addWeeklyPledges(n){
  const arr = getSeries();
  arr[arr.length-1] = (arr[arr.length-1] || 0) + n; // add to most recent week
  setSeries(arr);
  drawChart(); // refresh if visible
}
function updateChart(increment){
  addWeeklyPledges(increment);
}

/* Canvas line chart (no libraries) */
function drawChart(){
  const canvas = document.getElementById('pledgeChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const data = getSeries(); // 12 weeks
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0,0,w,h);

  // Axes
  ctx.strokeStyle = '#ddd';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(40,10);
  ctx.lineTo(40,h-30);
  ctx.lineTo(w-10,h-30);
  ctx.stroke();

  const max = Math.max(5, ...data);
  const xStep = (w-60) / (data.length-1);
  const yScale = (h-50) / max;

  // Line
  ctx.strokeStyle = '#00C389';
  ctx.lineWidth = 3;
  ctx.beginPath();
  data.forEach((v,i)=>{
    const x = 40 + i*xStep;
    const y = (h-30) - v*yScale;
    if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
  });
  ctx.stroke();

  // Points
  ctx.fillStyle = '#0057B8';
  data.forEach((v,i)=>{
    const x = 40 + i*xStep;
    const y = (h-30) - v*yScale;
    ctx.beginPath(); ctx.arc(x,y,3,0,Math.PI*2); ctx.fill();
  });

  // Labels
  ctx.fillStyle = '#6b7280';
  ctx.font = '12px Poppins, sans-serif';
  ctx.fillText('Weeks →', w-80, h-10);
  ctx.save();
  ctx.translate(10, h/2);
  ctx.rotate(-Math.PI/2);
  ctx.fillText('Pledges', 0, 0);
  ctx.restore();
}
drawChart();

/* Initialize series if empty */
if (!localStorage.getItem('airbrightSeries')) {
  setSeries([1,2,3,4,5,3,4,6,8,7,9,12]); // seed so the chart isn’t empty
  drawChart();
}