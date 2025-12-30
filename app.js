// ============================
// CONFIG: 여기만 바꾸면 됨
// ============================

// 1) 지금은 로컬 임시 운세로 가려면 false
// 2) 나중에 진짜 API 붙이면 true 로 변경
const USE_REMOTE_API = true;

// 백엔드 서버 (Django)
const API_BASE_URL = "https://today-lucky.onrender.com";

// 프론트 서버 (Live Server)
const FRONTEND_BASE_URL = "http://127.0.0.1:5500";

// API 경로
const API_PATH = "/api/fortune";

// (선택) 예전에 쓰던 redirect 패턴 유지용
const REDIRECT_URI = `${FRONTEND_BASE_URL}/temp.html`;

// ============================
// STORAGE
// ============================
const STORAGE_KEY = "fortuneKeyringProfile_v1";


// ============================
// ADMIN MESSAGE (비밀 멘트 전용)
// ============================
// ✅ admin.html에서 저장한 "비밀 멘트"를 메인 화면(운세 아래)에 표시하기 위한 기능
// - 운세(LOCAL_FORTUNES)는 건드리지 않음!
// - 멘트는 이 브라우저 localStorage에 저장됨
const ADMIN_MESSAGE_KEY = "fortuneKeyringAdminMessage_v1";

// 비밀 멘트 불러오기
function loadAdminMessage() {
  return (localStorage.getItem(ADMIN_MESSAGE_KEY) || "").trim();
}

// 비밀 멘트 화면에 반영 (index.html에 #adminMessage가 있어야 함)
function renderAdminMessage() {
  const el = document.getElementById("adminMessage");
  if (!el) return; // index.html에 없으면 그냥 무시

  const msg = loadAdminMessage();
  if (msg) {
    el.textContent = msg;
    el.style.display = "block";
  } else {
    el.textContent = "";
    el.style.display = "none";
  }
}


// ============================
// UTILS
// ============================
function qs(id) { return document.getElementById(id); }

function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    if (!obj || !obj.birth) return null;
    return obj;
  } catch {
    return null;
  }
}

function saveProfile(profile) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

function deleteProfile() {
  localStorage.removeItem(STORAGE_KEY);
}

// deterministic hash (FNV-1a 32-bit) for local fallback
function hashStringToInt(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = (h * 0x01000193) >>> 0;
  }
  return h >>> 0;
}

// ============================
// Provider Layer (여기가 핵심)
// ============================
async function getFortune(profile) {
  // ✅ 항상 API만 사용 (로컬 임시 운세 사용 X)
  return await fetchFortuneFromApi(profile);
}


async function fetchFortuneFromApi(profile) {
  const birth = profile.birth;
  const time = profile.birthTime ? "12:00" : "";

  const url = `${API_BASE_URL}/api/fortune?birth_date=${birth}${time ? `&birth_time=${time}` : ""
    }`;

  const response = await fetch(url, {
    method: "GET",
  });

  const data = await response.json();

  return {
    date: data.date,
    text: data.one_line,
    score: data.score,
    lucky: data.lucky,
    source: "api",
  };
}


// ============================
// UI Rendering
// ============================
function renderForm(existing = null) {
  const app = qs("app");
  const nameVal = existing?.name ?? "";
  const genderVal = existing?.gender ?? "";
  const birthVal = existing?.birth ?? "";
  const timeVal = existing?.birthTime ?? "";

  app.innerHTML = `
    <div class="center">
      <a href="admin.html" class="admin-link" title="비밀">🍀</a>
        <h1>오늘의 운세</h1>
        <p class="sub">처음 한 번만 입력하면<br>다음부터는 바로 오늘의 운세가 떠요.</p>
      </div>

    <label>이름 <span style="color:#b00020">*</span></label>
    <input id="name" type="text" placeholder="이름을 입력해 주세요" value="${escapeHtml(nameVal)}" />

    <div class="row">
      <div>
        <label>성별 (선택)</label>
        <select id="gender">
          <option value="" ${genderVal === "" ? "selected" : ""}>선택 안 함</option>
          <option value="F" ${genderVal === "F" ? "selected" : ""}>여성</option>
          <option value="M" ${genderVal === "M" ? "selected" : ""}>남성</option>
          <option value="X" ${genderVal === "X" ? "selected" : ""}>기타/비공개</option>
        </select>
      </div>
      <div>
        <label>태어난 시 (선택)</label>
        <select id="birthTime">
          <option value="" ${timeVal === "" ? "selected" : ""}>모름/선택 안 함</option>
          <option value="00-01" ${timeVal === "00-01" ? "selected" : ""}>자시(23~01)</option>
          <option value="01-03" ${timeVal === "01-03" ? "selected" : ""}>축시(01~03)</option>
          <option value="03-05" ${timeVal === "03-05" ? "selected" : ""}>인시(03~05)</option>
          <option value="05-07" ${timeVal === "05-07" ? "selected" : ""}>묘시(05~07)</option>
          <option value="07-09" ${timeVal === "07-09" ? "selected" : ""}>진시(07~09)</option>
          <option value="09-11" ${timeVal === "09-11" ? "selected" : ""}>사시(09~11)</option>
          <option value="11-13" ${timeVal === "11-13" ? "selected" : ""}>오시(11~13)</option>
          <option value="13-15" ${timeVal === "13-15" ? "selected" : ""}>미시(13~15)</option>
          <option value="15-17" ${timeVal === "15-17" ? "selected" : ""}>신시(15~17)</option>
          <option value="17-19" ${timeVal === "17-19" ? "selected" : ""}>유시(17~19)</option>
          <option value="19-21" ${timeVal === "19-21" ? "selected" : ""}>술시(19~21)</option>
          <option value="21-23" ${timeVal === "21-23" ? "selected" : ""}>해시(21~23)</option>
        </select>
      </div>
    </div>

    <label>생년월일 <span style="color:#b00020">*</span></label>
    <input id="birth" type="date" value="${escapeHtml(birthVal)}" />

    <button class="btn" id="saveBtn">오늘의 운세는?</button>
    ${existing ? `<button class="btn secondary" id="cancelBtn">취소</button>` : ""}
  `;

  // ✅ 폼 화면에서는 비밀 멘트는 상황에 따라 보여도 되고/안 보여도 됨
  // 지금은 "숨김" 처리 (원하면 renderAdminMessage()로 표시해도 됨)
  const adminMsgEl = qs("adminMessage");
  if (adminMsgEl) adminMsgEl.style.display = "none";

  qs("saveBtn").addEventListener("click", async () => {
    const profile = {
      name: (qs("name").value || "").trim(),
      gender: qs("gender").value || "",
      birthTime: qs("birthTime").value || "",
      birth: qs("birth").value || ""
    };

    if (!profile.name) {
      alert("이름을 입력해 주세요!");
      qs("name").focus();
      return;
    }

    if (!profile.birth) {
      alert("생년월일을 입력해 주세요!");
      qs("birth").focus();
      return;
    }

    saveProfile(profile);
    await renderFortune(profile);
  });

  if (existing) {
    qs("cancelBtn").addEventListener("click", () => renderFortune(existing));
  }
}

async function renderFortune(profile) {
  const app = qs("app");
  const t = todayStr();
  const who = profile.name ? `${profile.name}님` : "당신";

  // 로딩 UI
  app.innerHTML = `
    <div class="center">
    <a href="admin.html" class="admin-link" title="비밀">🍀</a>
      <h3>${who}</h3>
      <h1>오늘의 운세</h1>
      <div class="loading">
        불러오는 중 <span class="dot"></span><span class="dot"></span><span class="dot"></span>
      </div>
    </div>
  `;

  //아래가 원래코드
  //const fortune = await getFortune(profile);
  //(에러확인)불러오는중에서 안멈추고 실패이유뜸
  let fortune;
  try {
    fortune = await getFortune(profile);
  } catch (e) {
    console.error(e);
    app.innerHTML = `
    <div class="center">
    <a href="admin.html" class="admin-link" title="비밀">🍀</a>
      <h3>${who}</h3>
      <h1>오늘의 운세</h1>
      <div class="fortune-text" style="margin-top:16px;">
        ❌ API 호출 실패<br>
        Django 서버가 켜져있는지 / CORS가 막혔는지 확인해줘.
      </div>
      <div class="meta" style="margin-top:12px; text-align:left; white-space:pre-wrap;">
        ${escapeHtml(String(e))}
      </div>
      <div class="actions">
        <button class="btn" id="backBtn">입력으로 돌아가기</button>
      </div>
    </div>
  `;
    qs("backBtn").addEventListener("click", () => renderForm(profile));
    return;
  }

  // ============================
  // SCORE CLASS (점수에 따른 동그라미 색)
  // ============================
  const scoreClass =
    fortune.score >= 80 ? "score high" :
      fortune.score >= 50 ? "score mid" :
        "score low";

  const extra = fortune.extra
    ? `<div class="meta">${escapeHtml(JSON.stringify(fortune.extra))}</div>`
    : "";

  app.innerHTML = `
  <div class="center">
    <a href="admin.html" class="admin-link" title="비밀">🍀</a>
      <h3>${who}</h3>
      <h1>오늘의 운세</h1>
  </div>

  <div class="score-wrap">
    <div class="${scoreClass} clover">
      <span class="leaf leaf-left"></span>
      <span class="leaf leaf-right"></span>
      <span class="score-num">${fortune.score}</span>
    </div>
  </div>



  <div class="fortune-text">“${escapeHtml(fortune.text)}”</div>

  <div class="grid3">
    <div class="mini-card">
      <p class="mini-title">행운<br>컬러</p>
      <p class="mini-value">
        <span
          style="
            display:inline-block;
            width:10px;
            height:10px;
            border-radius:50%;
            background:${fortune.lucky?.color?.value || "#ddd"};
            vertical-align:middle;
            margin-right:6px;
          ">
        </span>
        ${escapeHtml(fortune.lucky?.color?.label || "-")}
      </p>
    </div>

    <div class="mini-card">
      <p class="mini-title">행운<br>아이템</p>
      <p class="mini-value">
        ${escapeHtml(fortune.lucky?.item?.label || "-")}
      </p>
    </div>

    <div class="mini-card">
      <p class="mini-title">행운<br>키워드</p>
      <p class="mini-value">
        ${escapeHtml(fortune.lucky?.keyword?.label || "-")}
      </p>
    </div>

  </div>

  <div class="admin-message" id="adminMessage" style="display:none;"></div>

  <div class="actions">
    <button class="btn danger" id="deleteBtn">삭제</button>
  </div>
`;



  renderAdminMessage();

  qs("deleteBtn").addEventListener("click", () => {
    const ok = confirm("삭제하시겠습니까?");
    if (!ok) return;
    deleteProfile();
    renderForm(null);
  });
}
// ============================
// ADMIN MESSAGE (비밀 멘트 표시)
// ============================
// index.html에 있는 <p id="adminMessage"> 영역에
// admin.html에서 저장한 "비밀 멘트"를 표시함
// ============================
// START
// ============================
(function init() {
  const profile = loadProfile();
  if (profile) renderFortune(profile);
  else renderForm(null);

  // ✅ 시작할 때도 비밀 멘트는 한번 반영(운세 화면에서 다시 호출되긴 함)
  renderAdminMessage();
})();
