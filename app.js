// ponytail: 백엔드 서버/프레임워크 없이 순수 브라우저 JS + 구글 시트 gviz 실시간 동기화로 동작
const STORAGE_KEY = 'hwaseong_sangrok_2027_v5';
const GAS_URL_KEY = 'hwaseong_sangrok_gas_url';
const PIN_HASH_KEY = 'hwaseong_sangrok_pin_sha256_v2';
const SUPER_PIN_HASH_KEY = 'hwaseong_sangrok_super_pin_sha256';
localStorage.removeItem('hwaseong_sangrok_pin_sha256');
// ponytail: 빈 문자열이면 암호 초기화 상태 -> 최초 접속 시 새 암호를 입력받아 설정
const ADMIN_PIN_SHA256 = '';
const SUPER_PIN_SHA256 = '';
const DEFAULT_SHEET_ID = '195eo5jKSlA6IZAp9NFtF0en7UHtAu6Q7ol93hnjHbNk'; // 27년조편성입력용
const DEFAULT_GAS_URL = 'https://script.google.com/macros/s/AKfycbwSwIjcG1QEd7sCvWaE3GxVkmfqxzDJbzJpb8pVizSyR_rNMVGGn4yKz7XnE0ZlxzIq/exec';

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
}

// ponytail: 회원 개인정보(이름·거주지·연락처)는 GitHub 코드에 일절 저장하지 않고 실행 시 구글 시트에서 실시간 로드
const INITIAL_DATA = {
  members: [],
  surveys: [],
  groups: [
    {
      id: '1경인골프',
      title: '1경인골프 (경인골프회)',
      rule: '1,3,4,5,6,7,8,9,10월 / 1번째 월요일 (3팀)',
      president: '',
      secretary: '',
      members: [],
      meetings: {
        '1월': { date: '2027-01-04 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '3월': { date: '2027-03-01 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '4월': { date: '2027-04-05 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '5월': { date: '2027-05-03 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '6월': { date: '2027-06-07 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '7월': { date: '2027-07-05 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '8월': { date: '2027-08-02 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '9월': { date: '2027-09-06 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '10월': { date: '2027-10-04 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]}
      }
    },
    {
      id: '2경인상록',
      title: '2경인상록 (경인상록회)',
      rule: '2,3,4,5,6,7,8,9,11월 / 4번째 금요일 (3팀)',
      president: '',
      secretary: '',
      members: [],
      meetings: {
        '2월': { date: '2027-02-26 (금)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '3월': { date: '2027-03-26 (금)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '4월': { date: '2027-04-23 (금)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '5월': { date: '2027-05-28 (금)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '6월': { date: '2027-06-25 (금)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '7월': { date: '2027-07-23 (금)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '8월': { date: '2027-08-27 (금)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '9월': { date: '2027-09-24 (금)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '11월': { date: '2027-11-26 (금)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]}
      }
    },
    {
      id: '3부천골프홀릭',
      title: '3부천골프홀릭 (부천골프홀릭)',
      rule: '2,3,4,5,6,7,8,9,11월 / 3번째 화요일 (3팀)',
      president: '',
      secretary: '',
      members: [],
      meetings: {
        '2월': { date: '2027-02-16 (화)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '3월': { date: '2027-03-16 (화)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '4월': { date: '2027-04-20 (화)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '5월': { date: '2027-05-18 (화)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '6월': { date: '2027-06-15 (화)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '7월': { date: '2027-07-20 (화)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '8월': { date: '2027-08-17 (화)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '9월': { date: '2027-09-21 (화)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '11월': { date: '2027-11-16 (화)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]}
      }
    },
    {
      id: '4상록춘추',
      title: '4상록춘추 (상록춘추)',
      rule: '2,3,4,5,6,7,8,9,11월 / 1번째 월요일 (3팀)',
      president: '',
      secretary: '',
      members: [],
      meetings: {
        '2월': { date: '2027-02-01 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '3월': { date: '2027-03-01 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '4월': { date: '2027-04-05 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '5월': { date: '2027-05-03 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '6월': { date: '2027-06-07 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '7월': { date: '2027-07-05 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '8월': { date: '2027-08-02 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '9월': { date: '2027-09-06 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]},
        '11월': { date: '2027-11-01 (월)', canceled: false, flights: [
          { no: '1조', time: '', course: '', players: ['', '', '', ''] },
          { no: '2조', time: '', course: '', players: ['', '', '', ''] },
          { no: '3조', time: '', course: '', players: ['', '', '', ''] }
        ]}
      }
    }
  ]
};

let state = loadState();
let isAdmin = false;
let isSuperAdmin = false;
let adminPin = '';
let selectedGroupId = state.groups[0].id;
let selectedMonth = upcomingMonth(state.groups[0]);
let selectedSlot = null;
let highlightMember = '';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return structuredClone(INITIAL_DATA);
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 2800);
}

function formatShortDate(dateStr) {
  if (!dateStr) return '';
  // "2027-01-04 (월)" 또는 "01-04 (월)" -> "01/04 (월)"
  const cleaned = String(dateStr).trim().replace(/^\d{4}[-./]/, '');
  return cleaned.replace(/^(\d{2})[-.](\d{2})/, '$1/$2');
}

function maskPhone(phone) {
  if (!phone) return '-';
  if (isAdmin) return phone;
  return phone.replace(/(\d{3})[-\s]?(\d{3,4})[-\s]?(\d{4})/, '$1-****-$3');
}

function getMemberGroups(name) {
  return state.groups.filter(g => g.members.includes(name)).map(g => g.id);
}

function getAttendanceCount(group, memberName) {
  let cnt = 0;
  Object.values(group.meetings).forEach(m => {
    if (m.canceled) return;
    m.flights.forEach(f => {
      if (f.players.includes(memberName)) cnt++;
    });
  });
  return cnt;
}

function getPreviousCompanions(group, currentMonth, playerName) {
  const months = Object.keys(group.meetings);
  const idx = months.indexOf(currentMonth);
  const prevCompanions = new Set();
  for (let i = 0; i < idx; i++) {
    const m = group.meetings[months[i]];
    if (m.canceled) continue;
    m.flights.forEach(f => {
      if (f.players.includes(playerName)) {
        f.players.forEach(p => { if (p && p !== playerName) prevCompanions.add(p); });
      }
    });
  }
  return prevCompanions;
}

function renderAll() {
  renderAdminVisibility();
  renderAnnualMatrix();
  renderGroupAndMonthTabs();
  renderPairingBoard();
  renderTeamsTab();
  renderMembersTab();
}

function renderAdminVisibility() {
  document.getElementById('adminBanner').classList.toggle('hidden', !isAdmin);
  document.getElementById('adminBannerText').innerHTML = isSuperAdmin
    ? '🛡️ <strong>관리자 활성화</strong> — 회원·회비 관리, 암호 변경, 시트 저장 및 백업 가능'
    : '🛠️ <strong>운영진 편집 활성화</strong> — 월별 조편성 편집 가능';
  document.getElementById('adminToggleBtn').textContent = (isAdmin && !isSuperAdmin) ? '🔓 운영진 종료' : '🔒 운영진';
  document.getElementById('superToggleBtn').textContent = isSuperAdmin ? '🔓 관리자 종료' : '🛡️ 관리자';
  document.querySelectorAll('.admin-only').forEach(el => el.classList.toggle('hidden', !isAdmin));
  document.querySelectorAll('.super-only').forEach(el => el.classList.toggle('hidden', !isSuperAdmin));
  const activeTab = document.querySelector('.tab-panel.active')?.id;
  if (!isAdmin || (!isSuperAdmin && activeTab === 'tab-members')) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    const firstBtn = document.querySelector('.tab-btn[data-tab="schedule"]');
    if (firstBtn) firstBtn.classList.add('active');
    document.getElementById('tab-schedule').classList.add('active');
  }
}

function renderAnnualMatrix() {
  const months = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월'];
  const tbl = document.getElementById('annualMatrixTable');
  let html = '<thead><tr><th>월</th>' +
    state.groups.map(g => `<th>${g.id.slice(1)}<br/><small>${g.president}</small></th>`).join('') +
    '</tr></thead><tbody>';

  months.forEach(m => {
    html += `<tr><td><strong>${m}</strong></td>`;
    state.groups.forEach(g => {
      const mt = g.meetings[m];
      if (!mt) {
        html += '<td class="hint">-</td>';
      } else {
        const hasMe = highlightMember && mt.flights.some(f => f.players.includes(highlightMember));
        const isCurrent = g.id === selectedGroupId && m === selectedMonth;
        const label = formatShortDate(mt.date);
        const activeStyle = hasMe
          ? 'background:#166534;color:#fff;'
          : (isCurrent ? 'border-color:#166534;background:#dcfce7;font-weight:800;' : '');
        html += `<td>
          <button class="matrix-cell-btn" style="${activeStyle}"
            onclick="jumpToMeeting('${g.id}','${m}')">
            ${mt.canceled ? `${label}(취소)` : label}
          </button>
        </td>`;
      }
    });
    html += '</tr>';
  });
  html += '</tbody>';
  tbl.innerHTML = html;
}

window.jumpToMeeting = function(groupId, month) {
  selectedGroupId = groupId;
  selectedMonth = month;
  selectedSlot = null;
  renderAnnualMatrix();
  renderGroupAndMonthTabs();
  renderPairingBoard();
};

function renderGroupAndMonthTabs() {
  const gWrap = document.getElementById('groupSubTabs');
  gWrap.innerHTML = state.groups.map(g => {
    const hasMe = highlightMember && g.members.includes(highlightMember);
    return `<button class="pill-btn ${g.id === selectedGroupId ? 'active' : ''}"
      onclick="selectGroup('${g.id}')">
      ${g.id}${hasMe ? ' ⭐' : ''}
    </button>`;
  }).join('');

  const group = state.groups.find(g => g.id === selectedGroupId);
  const months = Object.keys(group.meetings);
  if (!months.includes(selectedMonth)) selectedMonth = months[0];

  const mWrap = document.getElementById('monthSubTabs');
  mWrap.innerHTML = months.map(m => {
    const mt = group.meetings[m];
    const hasMe = highlightMember && mt.flights.some(f => f.players.includes(highlightMember));
    return `<button class="pill-btn ${m === selectedMonth ? 'active' : ''}"
      onclick="selectMonth('${m}')">
      ${m} · ${formatShortDate(mt.date)}${hasMe ? ' ⭐' : ''}
    </button>`;
  }).join('');

  // 스마트폰 가로 스크롤 탭에서 선택된 항목이 항상 보이도록 이동
  [gWrap, mWrap].forEach(w => {
    const a = w.querySelector('.active');
    if (a) w.scrollLeft = a.offsetLeft - (w.clientWidth - a.offsetWidth) / 2;
  });
}

// 오늘 이후 가장 가까운 정모 월을 기본 선택 (지난 일정은 건너뜀)
function upcomingMonth(g) {
  const today = new Date().toISOString().slice(0, 10);
  const keys = Object.keys(g.meetings);
  return keys.find(k => g.meetings[k].date.slice(0, 10) >= today) || keys[keys.length - 1];
}

window.selectGroup = function(gid) {
  selectedGroupId = gid;
  const g = state.groups.find(x => x.id === gid);
  selectedMonth = upcomingMonth(g);
  selectedSlot = null;
  renderAnnualMatrix();
  renderGroupAndMonthTabs();
  renderPairingBoard();
};

window.selectMonth = function(m) {
  selectedMonth = m;
  selectedSlot = null;
  renderAnnualMatrix();
  renderGroupAndMonthTabs();
  renderPairingBoard();
};

function normalizeTime(val) {
  const s = String(val || '').trim();
  let h, m;
  const colon = s.match(/^(\d{1,2}):(\d{2})/);
  if (colon) {
    h = parseInt(colon[1], 10);
    m = parseInt(colon[2], 10);
  } else {
    const digits = s.replace(/\D/g, '');
    if (digits.length === 3) {
      h = parseInt(digits[0], 10);
      m = parseInt(digits.slice(1), 10);
    } else if (digits.length >= 4) {
      h = parseInt(digits.slice(0, 2), 10);
      m = parseInt(digits.slice(2, 4), 10);
    } else {
      return '';
    }
  }
  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return '';
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function addMinutesToTime(hhmm, mins) {
  const norm = normalizeTime(hhmm);
  if (!norm) return '';
  const [h, m] = norm.split(':').map(Number);
  const total = (h * 60 + m + mins) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function renderPairingBoard() {
  const group = state.groups.find(g => g.id === selectedGroupId);
  const meeting = group.meetings[selectedMonth];
  const shortDate = formatShortDate(meeting.date);
  document.getElementById('currentMeetingTitle').textContent =
    `${group.title} — ${selectedMonth} 정기모임 (${shortDate}) ${meeting.canceled ? '☔ [취소/휴회]' : ''}`;
  document.getElementById('currentMeetingMeta').textContent =
    `정모일: ${shortDate} | 회장: ${group.president} | 규칙: ${group.rule}`;

  // 상단 일괄 입력 바 동기화 (코스: 동/서/남, 1조 시간)
  const firstCourse = meeting.flights[0]?.course || '';
  document.querySelectorAll('.course-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.course === firstCourse);
  });
  const batchTimeEl = document.getElementById('batchTimeInput');
  if (batchTimeEl) batchTimeEl.value = normalizeTime(meeting.flights[0]?.time);

  const container = document.getElementById('flightsContainer');
  container.innerHTML = meeting.flights.map((f, fIdx) => {
    const hasMe = highlightMember && f.players.includes(highlightMember);
    const normTime = normalizeTime(f.time);
    return `<div class="flight-card ${hasMe ? 'highlight-me' : ''}">
      <div class="flight-header">
        <span class="flight-title">${f.no}</span>
        <div class="flight-meta">
          ${isAdmin
            ? `<input type="text" inputmode="numeric" maxlength="5" placeholder="07:30" value="${normTime}" aria-label="${f.no} 시간" onchange="updateFlightMeta(${fIdx},'time',this.value)" />
               <span class="badge">⛳ ${f.course || '코스미정'}</span>`
            : `<span class="badge">⏰ ${normTime || '시간미정'}</span><span class="badge">⛳ ${f.course || '코스미정'}</span>`
          }
        </div>
      </div>
      <div class="slots-grid">
        ${f.players.map((p, sIdx) => {
          const isSelected = selectedSlot && selectedSlot.flightIdx === fIdx && selectedSlot.slotIdx === sIdx;
          const isMe = highlightMember && p === highlightMember;
          return `<div class="player-slot ${p ? '' : 'empty'} ${isSelected ? 'selected-slot' : ''} ${isMe ? 'is-me' : ''}"
            onclick="onSlotClick(${fIdx},${sIdx})">
            <span>${p || (isAdmin ? '+ 빈 슬롯' : '미배정')}</span>
            ${isAdmin && p ? `<button class="remove-slot-btn" onclick="event.stopPropagation();removePlayerFromSlot(${fIdx},${sIdx})" title="제외">×</button>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }).join('');

  const assignedPlayers = new Set(meeting.flights.flatMap(f => f.players.filter(Boolean)));
  document.getElementById('rosterCountBadge').textContent = `${assignedPlayers.size} / ${group.members.length}명 배정`;

  const rosterEl = document.getElementById('groupRosterList');
  rosterEl.innerHTML = group.members.map(name => {
    const isAssigned = assignedPlayers.has(name);
    const cnt = getAttendanceCount(group, name);
    const role = name === group.president ? '회장' : '';
    const isMe = highlightMember === name;
    return `<button class="member-chip ${isAssigned ? 'assigned' : ''} ${isMe ? 'is-me' : ''}"
      onclick="assignMemberToFlight('${name}')">
      ${role ? `<span class="role-tag">${role}</span>` : ''}
      <span>${name}</span>
      <small>(${cnt}회)</small>
    </button>`;
  }).join('');

  const guestSel = document.getElementById('guestMemberSelect');
  if (guestSel) {
    const others = state.members.filter(m => !group.members.includes(m.name) && m.status !== 'REST');
    guestSel.innerHTML = others.map(m => `<option value="${m.name}">${m.name} (${m.region || m.note || '-'})</option>`).join('');
  }
}

function applyBatchStartTime(val) {
  const group = state.groups.find(g => g.id === selectedGroupId);
  const flights = group.meetings[selectedMonth].flights;
  const base = normalizeTime(val);
  flights[0].time = base;
  if (base) {
    if (flights[1]) flights[1].time = addMinutesToTime(base, 7);
    if (flights[2]) flights[2].time = addMinutesToTime(base, 14);
  }
  saveState();
  renderPairingBoard();
}

document.querySelectorAll('.course-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!isAdmin) return;
    const course = btn.dataset.course;
    const group = state.groups.find(g => g.id === selectedGroupId);
    group.meetings[selectedMonth].flights.forEach(f => { f.course = course; });
    saveState();
    renderPairingBoard();
  });
});

document.getElementById('batchTimeInput').addEventListener('change', e => {
  if (!isAdmin) return;
  applyBatchStartTime(e.target.value);
});

window.updateFlightMeta = function(fIdx, key, val) {
  if (key === 'time' && fIdx === 0) {
    return applyBatchStartTime(val);
  }
  const group = state.groups.find(g => g.id === selectedGroupId);
  group.meetings[selectedMonth].flights[fIdx][key] = key === 'time' ? normalizeTime(val) : val.trim();
  saveState();
  if (key === 'time') renderPairingBoard();
};

window.onSlotClick = function(fIdx, sIdx) {
  if (!isAdmin) return;
  selectedSlot = { flightIdx: fIdx, slotIdx: sIdx };
  renderPairingBoard();
};

window.removePlayerFromSlot = function(fIdx, sIdx) {
  if (!isAdmin) return;
  const group = state.groups.find(g => g.id === selectedGroupId);
  group.meetings[selectedMonth].flights[fIdx].players[sIdx] = '';
  selectedSlot = { flightIdx: fIdx, slotIdx: sIdx };
  saveState();
  renderPairingBoard();
  renderAnnualMatrix();
};

window.assignMemberToFlight = function(name) {
  if (!isAdmin) return;
  const group = state.groups.find(g => g.id === selectedGroupId);
  const meeting = group.meetings[selectedMonth];

  for (let f of meeting.flights) {
    const idx = f.players.indexOf(name);
    if (idx !== -1) {
      f.players[idx] = '';
      saveState();
      renderPairingBoard();
      renderAnnualMatrix();
      return;
    }
  }

  if (selectedSlot) {
    meeting.flights[selectedSlot.flightIdx].players[selectedSlot.slotIdx] = name;
    selectedSlot = null;
  } else {
    let placed = false;
    for (let f of meeting.flights) {
      const emptyIdx = f.players.findIndex(p => !p);
      if (emptyIdx !== -1) {
        f.players[emptyIdx] = name;
        placed = true;
        break;
      }
    }
    if (!placed) return showToast('1~3조(12명)가 모두 찼습니다.');
  }
  saveState();
  renderPairingBoard();
  renderAnnualMatrix();
};

document.getElementById('autoPairBtn').addEventListener('click', () => {
  if (!isAdmin) return;
  const group = state.groups.find(g => g.id === selectedGroupId);
  const meeting = group.meetings[selectedMonth];
  const pool = [...group.members].slice(0, 12);

  let bestFlights = null;
  let bestScore = Infinity;

  for (let trial = 0; trial < 40; trial++) {
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const candidate = [0, 1, 2].map(i => shuffled.slice(i * 4, i * 4 + 4));
    let score = 0;
    candidate.forEach(fl => {
      fl.forEach(p => {
        if (!p) return;
        const prev = getPreviousCompanions(group, selectedMonth, p);
        fl.forEach(other => { if (other && other !== p && prev.has(other)) score++; });
      });
    });
    if (score < bestScore) {
      bestScore = score;
      bestFlights = candidate;
      if (score === 0) break;
    }
  }

  meeting.flights.forEach((f, idx) => {
    const arr = bestFlights[idx] || [];
    f.players = [arr[0] || '', arr[1] || '', arr[2] || '', arr[3] || ''];
  });
  saveState();
  renderPairingBoard();
  renderAnnualMatrix();
  showToast(`자동 조편성 완료! (이전 동반 중복 ${bestScore / 2}건)`);
});

document.getElementById('toggleCancelBtn').addEventListener('click', () => {
  if (!isAdmin) return;
  const group = state.groups.find(g => g.id === selectedGroupId);
  const mt = group.meetings[selectedMonth];
  mt.canceled = !mt.canceled;
  saveState();
  renderPairingBoard();
  renderAnnualMatrix();
});

document.getElementById('addGuestToFlightBtn').addEventListener('click', () => {
  const name = document.getElementById('guestMemberSelect').value;
  if (name) window.assignMemberToFlight(name);
});

function addExternalGuest() {
  const input = document.getElementById('externalGuestInput');
  const name = (input?.value || '').trim();
  if (!name) return showToast('비회원 이름을 입력해 주세요.');
  window.assignMemberToFlight(name);
  input.value = '';
}

document.getElementById('addExternalGuestBtn').addEventListener('click', addExternalGuest);
document.getElementById('externalGuestInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    addExternalGuest();
  }
});

document.getElementById('copyKakaoBtn').addEventListener('click', async () => {
  const group = state.groups.find(g => g.id === selectedGroupId);
  const mt = group.meetings[selectedMonth];
  const lines = [
    `⛳ [${group.title}] ${selectedMonth} 정기모임 조편성 안내`,
    `📅 일시: ${formatShortDate(mt.date)}`,
    `👑 회장: ${group.president}`,
    mt.canceled ? `\n☔ 해당 월 정기모임은 취소(휴회)되었습니다.` : '',
    ...(!mt.canceled ? mt.flights.map(f => {
      const names = f.players.filter(Boolean).join(', ') || '미배정';
      return `▪ ${f.no} (${f.time || '시간미정'} / ${f.course || '-'}코스): ${names}`;
    }) : []),
    `\n🔗 모바일 조편성표 확인: ${location.href.split('#')[0]}`
  ].filter(Boolean);

  try {
    await navigator.clipboard.writeText(lines.join('\n'));
    showToast('💬 카카오톡 공지 문구가 복사되었습니다!');
  } catch (_) {
    prompt('아래 내용을 복사해 단톡방에 붙여넣으세요:', lines.join('\n'));
  }
});

// TAB 2: 연단체 팀 구성
function renderTeamsTab() {
  const grid = document.getElementById('teamsAssignmentGrid');
  grid.innerHTML = state.groups.map(g => {
    return `<div class="team-col">
      <div class="team-col-header">
        <div>
          <h3>${g.title}</h3>
          <p class="hint">${g.rule}</p>
        </div>
        <span class="badge">${g.members.length}명</span>
      </div>
      <p class="hint" style="margin-bottom:8px;">👑 회장: <strong>${g.president}</strong></p>
      <div class="team-member-list">
        ${g.members.map((name, idx) => {
          const m = state.members.find(x => x.name === name);
          const role = name === g.president ? '회장' : '';
          const region = m?.region || '-';
          const phone = m?.phone || '';
          return `<div class="team-member-row ${highlightMember === name ? 'is-me' : ''}">
            <div class="team-member-info">
              <span class="team-member-name">${idx + 1}. ${role ? `<span class="role-tag">${role}</span> ` : ''}<strong>${name}</strong></span>
              <span class="team-member-sub">📍 ${region}${phone ? ` · 📞 <a href="tel:${phone}">${phone}</a>` : ''}</span>
            </div>
            ${isAdmin ? `<button class="remove-slot-btn" onclick="toggleTeamMember('${g.id}','${name}')" title="제외">×</button>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }).join('');

  const unassigned = state.members.filter(m => m.status !== 'REST' && getMemberGroups(m.name).length === 0);
  const poolEl = document.getElementById('unassignedMembersPool');
  poolEl.innerHTML = unassigned.length === 0
    ? '<span class="hint">모든 활동/대기 회원이 1개 이상의 연단체에 배정되었습니다.</span>'
    : unassigned.map(m => `<div class="team-member-row unassigned-row">
        <div class="team-member-info">
          <span class="team-member-name"><strong>${m.name}</strong> ${m.note ? `<span class="badge badge-new">${m.note}</span>` : ''}</span>
          <span class="team-member-sub">📍 ${m.region || '-'}${m.phone ? ` · 📞 <a href="tel:${m.phone}">${m.phone}</a>` : ''}</span>
        </div>
        ${isAdmin ? `<div class="assign-btns">${state.groups.map(g => `<button class="btn btn-outline btn-sm" style="padding:3px 7px;font-size:0.75rem;" onclick="toggleTeamMember('${g.id}','${m.name}')">+${g.id.slice(1,3)}</button>`).join('')}</div>` : ''}
      </div>`).join('');
}

window.toggleTeamMember = function(groupId, memberName) {
  if (!isAdmin) return showToast('운영진 모드에서 변경할 수 있습니다.');
  const g = state.groups.find(x => x.id === groupId);
  const idx = g.members.indexOf(memberName);
  if (idx === -1) {
    g.members.push(memberName);
    showToast(`${memberName} 회원을 [${groupId}]에 배정했습니다.`);
  } else {
    g.members.splice(idx, 1);
    showToast(`${memberName} 회원을 [${groupId}]에서 제외했습니다.`);
  }
  saveState();
  renderAll();
};

// TAB 3: 회원 및 회비 관리
function renderMembersTab() {
  const activeCnt = state.members.filter(m => m.status === 'ACTIVE27').length;
  const paidCnt = state.members.filter(m => m.fee27).length;
  const waitCnt = state.members.filter(m => m.status === 'WAIT' || m.status === 'NEW26').length;
  const restCnt = state.members.filter(m => m.status === 'REST').length;

  document.getElementById('memberStatsRow').innerHTML = `
    <div class="stat-box"><div class="hint">27년 활동회원</div><div class="num">${activeCnt}명</div></div>
    <div class="stat-box"><div class="hint">27회비 납부 완료</div><div class="num">${paidCnt}명</div></div>
    <div class="stat-box"><div class="hint">대기 / 신규회원</div><div class="num">${waitCnt}명</div></div>
    <div class="stat-box"><div class="hint">휴회 회원 (25~27休)</div><div class="num">${restCnt}명</div></div>
  `;

  const q = (document.getElementById('memberSearchInput').value || '').trim().toLowerCase();
  const cat = document.getElementById('memberCategoryFilter').value;

  const filtered = state.members.filter(m => {
    if (cat === 'WAIT' && m.status !== 'WAIT' && m.status !== 'NEW26') return false;
    else if (cat !== 'ALL' && cat !== 'WAIT' && m.status !== cat) return false;
    if (highlightMember && m.name !== highlightMember) return false;
    if (!q) return true;
    return [m.name, m.region, m.phone, m.note, m.recommender].some(v => (v || '').toLowerCase().includes(q));
  });

  const tbody = document.querySelector('#membersTable tbody');
  tbody.innerHTML = filtered.map(m => {
    const groups = getMemberGroups(m.name);
    const statusBadge = m.status === 'ACTIVE27'
      ? '<span class="badge badge-paid">활동</span>'
      : ((m.status === 'WAIT' || m.status === 'NEW26')
        ? `<span class="badge badge-new">${m.note || '대기'}</span>`
        : `<span class="badge badge-rest">${m.note || '휴회'}</span>`);
    return `<tr>
      <td>${m.no}</td>
      <td><strong>${m.name}</strong></td>
      <td>${statusBadge}</td>
      <td>${m.region || '-'}</td>
      <td>${isAdmin && m.phone ? `<a href="tel:${m.phone}">${m.phone}</a>` : maskPhone(m.phone)}</td>
      <td>
        <button class="badge ${m.fee27 ? 'badge-paid' : 'badge-unpaid'}"
          style="border:none;cursor:${isAdmin ? 'pointer' : 'default'};"
          onclick="toggleMemberFee(${m.no})">
          ${m.fee27 ? '납부완료' : '미납'}
        </button>
      </td>
      <td>${groups.length ? groups.join(', ') : '<span class="hint">-</span>'}</td>
      <td>${[m.note, m.recommender ? `추천:${m.recommender}` : ''].filter(Boolean).join(' / ') || '-'}</td>
      <td class="admin-only ${isAdmin ? '' : 'hidden'}">
        <button class="btn btn-outline btn-sm" onclick="editMember(${m.no})">수정</button>
      </td>
    </tr>`;
  }).join('');
}

window.toggleMemberFee = function(no) {
  if (!isAdmin) return;
  const m = state.members.find(x => x.no === no);
  if (!m) return;
  m.fee27 = !m.fee27;
  if (m.fee27 && m.status === 'REST') m.status = 'ACTIVE27';
  saveState();
  renderMembersTab();
};

window.editMember = function(no) {
  if (!isAdmin) return;
  const m = state.members.find(x => x.no === no);
  if (!m) return;
  const region = prompt(`${m.name} 회원 거주지:`, m.region);
  if (region === null) return;
  const phone = prompt(`${m.name} 회원 연락처:`, m.phone);
  if (phone === null) return;
  const status = prompt(`상태 (ACTIVE27=활동, WAIT=대기/신규, REST=휴회):`, m.status);
  m.region = region.trim();
  m.phone = phone.trim();
  if (['ACTIVE27', 'WAIT', 'NEW26', 'REST'].includes(status)) m.status = status;
  saveState();
  renderAll();
};

document.getElementById('addMemberBtn').addEventListener('click', () => {
  if (!isAdmin) return;
  const name = prompt('신규/대기 회원 이름:');
  if (!name) return;
  const region = prompt('거주지 (시/군/구):', '') || '';
  const phone = prompt('연락처 (010-XXXX-XXXX):', '') || '';
  const recommender = prompt('추천인 이름 (없으면 빈칸):', '') || '';
  const nextNo = Math.max(0, ...state.members.map(m => m.no)) + 1;
  state.members.push({
    no: nextNo,
    name: name.trim(),
    region: region.trim(),
    phone: phone.trim(),
    fee27: false,
    status: 'WAIT',
    note: '대기',
    recommender: recommender.trim()
  });
  saveState();
  renderAll();
  showToast(`${name} 회원이 등록되었습니다.`);
});

document.getElementById('memberSearchInput').addEventListener('input', renderMembersTab);
document.getElementById('memberCategoryFilter').addEventListener('change', renderMembersTab);

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
  });
});

function openPinModal({ icon, title, desc, validate }) {
  const dlg = document.getElementById('pinDialog');
  const form = document.getElementById('pinForm');
  const input = document.getElementById('pinInput');
  const errEl = document.getElementById('pinError');
  const cancelBtn = document.getElementById('pinCancelBtn');

  document.getElementById('pinIcon').textContent = icon;
  document.getElementById('pinTitle').textContent = title;
  document.getElementById('pinDesc').textContent = desc;
  input.value = '';
  errEl.classList.add('hidden');
  dlg.showModal();
  setTimeout(() => input.focus(), 50);

  return new Promise(resolve => {
    function finish(val) {
      form.onsubmit = null;
      cancelBtn.onclick = null;
      dlg.oncancel = null;
      if (dlg.open) dlg.close();
      resolve(val);
    }

    cancelBtn.onclick = () => finish(null);
    dlg.oncancel = (e) => { e.preventDefault(); finish(null); };

    form.onsubmit = async (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) {
        errEl.textContent = '비밀번호를 입력해 주세요.';
        errEl.classList.remove('hidden');
        input.focus();
        return;
      }
      if (validate) {
        const res = await validate(val);
        if (!res) {
          errEl.textContent = '비밀번호가 일치하지 않습니다.';
          errEl.classList.remove('hidden');
          input.value = '';
          input.focus();
          return;
        }
        return finish(res);
      }
      finish(val);
    };
  });
}

async function authenticateRole({ label, codeHash, storageKey, isSuper }) {
  const icon = isSuper ? '🛡️' : '🔒';
  const customHash = localStorage.getItem(storageKey);
  if (!codeHash && !customHash) {
    const newPin = await openPinModal({
      icon,
      title: `${label} 새 비밀번호 설정`,
      desc: '새로 사용할 비밀번호를 입력해 주세요'
    });
    if (!newPin) return null;
    const newHash = await sha256Hex(newPin);
    localStorage.setItem(storageKey, newHash);
    prompt(
      `🔓 새 ${label} 암호가 설정되었습니다.\n모든 기기에 영구 고정하려면 아래 64자리 해시값을 복사해 app.js의 ${isSuper ? 'SUPER_PIN_SHA256' : 'ADMIN_PIN_SHA256'}에 붙여넣으세요:`,
      newHash
    );
    return newHash;
  }

  return await openPinModal({
    icon,
    title: `${label} 인증`,
    desc: '비밀번호를 입력해 주세요',
    validate: async (pin) => {
      const inputHash = await sha256Hex(pin);
      if ((codeHash && inputHash === codeHash) || (customHash && inputHash === customHash)) {
        return inputHash;
      }
      return null;
    }
  });
}

document.getElementById('adminToggleBtn').addEventListener('click', async () => {
  if (isAdmin && !isSuperAdmin) {
    isAdmin = false;
    adminPin = '';
    selectedSlot = null;
    renderAll();
    return showToast('운영진 종료되었습니다.');
  }
  const hash = await authenticateRole({ label: '운영진', codeHash: ADMIN_PIN_SHA256, storageKey: PIN_HASH_KEY, isSuper: false });
  if (!hash) return;
  isAdmin = true;
  isSuperAdmin = false;
  adminPin = hash;
  renderAll();
  showToast('🔓 운영진 편집이 활성화되었습니다.');
});

document.getElementById('superToggleBtn').addEventListener('click', async () => {
  if (isSuperAdmin) {
    isSuperAdmin = false;
    isAdmin = false;
    adminPin = '';
    selectedSlot = null;
    renderAll();
    return showToast('관리자 종료되었습니다.');
  }
  const hash = await authenticateRole({ label: '관리자', codeHash: SUPER_PIN_SHA256, storageKey: SUPER_PIN_HASH_KEY, isSuper: true });
  if (!hash) return;
  isAdmin = true;
  isSuperAdmin = true;
  adminPin = hash;
  renderAll();
  showToast('🛡️ 관리자가 활성화되었습니다.');
});

async function handlePinChange(label, storageKey, constName) {
  if (!isSuperAdmin) return;
  const newPin = prompt(`새로 사용할 ${label} 암호를 입력하세요 (영문+숫자 6자리 이상 권장):`);
  if (!newPin || !newPin.trim()) return;
  const newHash = await sha256Hex(newPin.trim());
  localStorage.setItem(storageKey, newHash);
  if (constName === 'SUPER_PIN_SHA256') adminPin = newHash;
  prompt(
    `✅ 현재 브라우저에 새 ${label} 암호가 즉시 적용되었습니다.\n모든 기기에 영구 반영하려면 아래 SHA-256 해시값을 app.js의 ${constName}에 붙여넣으세요:`,
    newHash
  );
}

document.getElementById('changePinBtn').addEventListener('click', () => handlePinChange('운영진', PIN_HASH_KEY, 'ADMIN_PIN_SHA256'));
document.getElementById('changeSuperPinBtn').addEventListener('click', () => handlePinChange('관리자', SUPER_PIN_HASH_KEY, 'SUPER_PIN_SHA256'));

// 구글 시트 직접 동기화 (gviz JSONP - fetch() 미사용으로 CORS 오류 원천 차단)
const syncDialog = document.getElementById('syncDialog');
document.getElementById('syncBtn').addEventListener('click', () => {
  document.getElementById('gasUrlInput').value = localStorage.getItem(GAS_URL_KEY) || '';
  syncDialog.showModal();
});

document.getElementById('saveGasUrlBtn').addEventListener('click', () => {
  const url = document.getElementById('gasUrlInput').value.trim();
  localStorage.setItem(GAS_URL_KEY, url);
  showToast('연동 URL이 저장되었습니다.');
});

function loadSheetGviz(spreadsheetId, sheetName) {
  return new Promise((resolve, reject) => {
    window.google = window.google || {};
    window.google.visualization = window.google.visualization || {};
    window.google.visualization.Query = window.google.visualization.Query || {};

    const script = document.createElement('script');
    const timer = setTimeout(() => {
      script.remove();
      reject(new Error(`시트(${sheetName}) 응답 시간 초과`));
    }, 10000);

    window.google.visualization.Query.setResponse = (res) => {
      clearTimeout(timer);
      script.remove();
      if (res && res.status === 'ok' && res.table) {
        resolve(res.table);
      } else {
        reject(new Error(`시트(${sheetName}) 데이터를 읽을 수 없습니다.`));
      }
    };

    script.onerror = () => {
      clearTimeout(timer);
      script.remove();
      reject(new Error(`시트(${sheetName}) 연결 실패`));
    };

    script.src = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:json&headers=0&sheet=${encodeURIComponent(sheetName)}&_=${Date.now()}`;
    document.body.appendChild(script);
  });
}

function cellVal(row, idx) {
  if (!row || !row.c || !row.c[idx]) return '';
  const cell = row.c[idx];
  if (cell.v !== undefined && cell.v !== null && String(cell.v).trim() !== '') return String(cell.v).trim();
  if (cell.f !== undefined && cell.f !== null) return String(cell.f).trim();
  return '';
}

function cellFormatted(row, idx) {
  if (!row || !row.c || !row.c[idx]) return '';
  const cell = row.c[idx];
  if (cell.f !== undefined && cell.f !== null && String(cell.f).trim() !== '') return String(cell.f).trim();
  if (cell.v !== undefined && cell.v !== null) return String(cell.v).trim();
  return '';
}

async function pullDirectlyFromGoogleSheets(sheetId, silent = false) {
  // 1. 27명단 탭 실시간 파싱
  const memberTable = await loadSheetGviz(sheetId, '27명단');
  const newMembers = [];
  (memberTable.rows || []).forEach(r => {
    const name = cellVal(r, 1);
    if (!name || name === '이름') return;
    const region = cellVal(r, 2);
    const phone = cellVal(r, 3);
    const note = cellVal(r, 4);
    const colF = cellVal(r, 5);
    let status = 'ACTIVE27';
    let recommender = '';
    if (note.includes('休')) {
      status = 'REST';
    } else if (note.includes('대기') || note.includes('新')) {
      status = 'WAIT';
      recommender = (colF && colF !== '1' && colF !== '1.0') ? colF : '';
    }
    newMembers.push({
      no: newMembers.length + 1,
      name,
      region,
      phone,
      fee27: colF === '1' || colF === '1.0',
      status,
      note,
      recommender
    });
  });

  // 2. 4개 연단체 탭 실시간 파싱 (1경인골프, 2경인상록, 3부천골프홀릭, 4상록춘추)
  for (const group of state.groups) {
    try {
      const gTable = await loadSheetGviz(sheetId, group.id);
      const rows = gTable.rows || [];
      const sheetMembers = [];

      // 좌측 A열(순서)에 번호가 있는 행(Row 5~)에서 회장, 총무, 소속 회원 실시간 추출
      for (let i = 3; i < rows.length; i++) {
        const seq = parseFloat(cellVal(rows[i], 0));
        if (isNaN(seq)) continue;
        const mName = cellFormatted(rows[i], 2);
        const role = cellFormatted(rows[i], 5);
        if (mName && mName !== '#N/A' && mName !== '이름') {
          if (!sheetMembers.includes(mName)) sheetMembers.push(mName);
          if (role === '회장') group.president = mName;
          if (role === '총무') group.secretary = mName;
        }
      }
      // 시트에 1명이라도 있으면 시트 명단을 그대로 반영 (임의 데모 데이터 완전 제거)
      if (sheetMembers.length >= 1) {
        group.members = sheetMembers;
      }

      // 우측 H~O열 (col 7~14) 월별 조편성 실시간 반영 (빈칸이면 빈칸 그대로 초기화)
      const monthKeys = Object.keys(group.meetings);
      let currentMonthIdx = -1;
      for (let i = 1; i < rows.length; i++) {
        const colH = cellFormatted(rows[i], 7);
        if (colH === '1조') currentMonthIdx++;
        if (['1조', '2조', '3조'].includes(colH) && currentMonthIdx >= 0 && currentMonthIdx < monthKeys.length) {
          const mKey = monthKeys[currentMonthIdx];
          const mt = group.meetings[mKey];
          const fIdx = colH === '1조' ? 0 : (colH === '2조' ? 1 : 2);
          const timeStr = cellFormatted(rows[i], 9);
          const courseStr = cellFormatted(rows[i], 10);
          const p1 = cellFormatted(rows[i], 11);
          const p2 = cellFormatted(rows[i], 12);
          const p3 = cellFormatted(rows[i], 13);
          const p4 = cellFormatted(rows[i], 14);

          mt.flights[fIdx].time = timeStr || '';
          mt.flights[fIdx].course = courseStr || '';
          if (p1 === '취' && p2 === '소') {
            mt.canceled = true;
            mt.flights[fIdx].players = ['', '', '', ''];
          } else {
            if (fIdx === 0) mt.canceled = false;
            mt.flights[fIdx].players = [p1 || '', p2 || '', p3 || '', p4 || ''];
          }
        }
      }
    } catch (_) {}
  }

  if (newMembers.length > 0) {
    state.members = newMembers;
  }
  saveState();
  renderAll();
  if (!silent) showToast('✅ 구글 시트 최신 변경사항이 반영되었습니다!');
}

async function handleSheetPull(silent = false) {
  const inputEl = document.getElementById('gasUrlInput');
  const inputUrl = inputEl ? inputEl.value.trim() : '';
  if (inputUrl) localStorage.setItem(GAS_URL_KEY, inputUrl);

  let sheetId = DEFAULT_SHEET_ID;
  const match = inputUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match) sheetId = match[1];

  try {
    if (!silent) showToast('구글 시트(27년조편성입력용) 최신 데이터 동기화 중...');
    await pullDirectlyFromGoogleSheets(sheetId, silent);
    if (syncDialog.open) syncDialog.close();
  } catch (err) {
    if (!silent) alert('시트 불러오기 오류: ' + err.message);
  }
}

document.getElementById('pullFromSheetBtn').addEventListener('click', () => handleSheetPull(false));
document.getElementById('quickRefreshBtn').addEventListener('click', () => handleSheetPull(false));

async function saveToSheet(scope = 'groups') {
  if (!isAdmin) return;
  saveState();
  const url = (document.getElementById('gasUrlInput')?.value || localStorage.getItem(GAS_URL_KEY) || DEFAULT_GAS_URL).trim();
  if (!url || !url.includes('script.google.com')) {
    if (isSuperAdmin && scope === 'all') {
      syncDialog.showModal();
      return alert('시트에 저장하려면 Apps Script 웹앱 주소(https://script.google.com/macros/s/.../exec)를 연동 설정에 등록해 주세요.');
    }
    return showToast('💾 조편성이 기기에 저장되었습니다. (시트 자동 반영은 관리자 연동 필요)');
  }
  try {
    showToast(scope === 'groups' ? '조편성을 구글 시트에 저장 중...' : '구글 시트에 전체 저장 중...');
    await fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ pin: adminPin, scope, state })
    });
    showToast(scope === 'groups' ? '💾 조편성이 구글 시트에 저장되었습니다!' : '💾 전체 데이터가 구글 시트에 저장되었습니다!');
  } catch (err) {
    alert('시트 저장 오류: ' + err.message);
  }
}

document.getElementById('savePairingBtn').addEventListener('click', () => saveToSheet('groups'));
document.getElementById('clearPairingBtn').addEventListener('click', () => {
  if (!isAdmin) return;
  const group = state.groups.find(g => g.id === selectedGroupId);
  const mt = group.meetings[selectedMonth];
  if (!confirm(`[${group.id}] ${selectedMonth} 조편성의 코스·시간·이름을 모두 삭제할까요?`)) return;
  mt.canceled = false;
  mt.flights.forEach(f => {
    f.time = '';
    f.course = '';
    f.players = ['', '', '', ''];
  });
  selectedSlot = null;
  saveState();
  renderAll();
  showToast('🗑️ 조편성이 모두 삭제되었습니다. (시트 반영 시 [조편성 저장] 클릭)');
});
document.getElementById('saveSheetBtn').addEventListener('click', () => saveToSheet('all'));

document.getElementById('exportJsonBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `hwaseong-sangrok-2027-backup.json`;
  a.click();
});

// PC에서는 연간 일정표를 펼치고, 스마트폰에서는 접어서 조편성을 먼저 보여줌
document.getElementById('annualDetails').open = matchMedia('(min-width: 981px)').matches;

// 초기 렌더링 후 즉시 구글 시트 최신 데이터를 자동으로 동기화
renderAll();
handleSheetPull(true);
