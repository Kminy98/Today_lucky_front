// ===== 설정 =====
const ADMIN_PIN = "1210"; // ✅ 너만 아는 PIN으로 바꿔
const ADMIN_MESSAGE_KEY = "fortuneKeyringAdminMessage_v1";

// ===== 유틸 =====
function $(id){ return document.getElementById(id); }

function unlockPanel(){
  $("gate").style.display = "none";
  $("panel").style.display = "block";

  // 기존 저장된 멘트 불러오기
  $("adminMessage").value = localStorage.getItem(ADMIN_MESSAGE_KEY) || "";
  $("adminMessage").focus();
}

(function init(){
  // Enter 키로도 들어가기/저장 되게
  $("pin")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") $("enterBtn").click();
  });

  $("adminMessage")?.addEventListener("keydown", (e) => {
    // Ctrl/Cmd + Enter로 저장
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      $("saveMsgBtn").click();
    }
  });

  // 들어가기
  $("enterBtn").addEventListener("click", () => {
    const pin = ($("pin").value || "").trim();
    if (pin !== ADMIN_PIN){
      alert("너 누구야");
      $("pin").focus();
      return;
    }
    unlockPanel();
  });

  // 저장
  $("saveMsgBtn").addEventListener("click", () => {
    const msg = ($("adminMessage").value || "").trim();

    // 빈 값이면 "표시 안 함" 처리(삭제)
    if (!msg) {
      localStorage.removeItem(ADMIN_MESSAGE_KEY);
      alert("멘트 비움!");
      return;
    }

    localStorage.setItem(ADMIN_MESSAGE_KEY, msg);
    alert("저장 완료!");
  });

  // 시작 시엔 잠금 상태 유지
  $("panel").style.display = "none";
})();
