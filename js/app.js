// 🔥 Broaster Frontend Script – by Pingu

const roastBtn = document.getElementById("roastBtn");
const promptEl = document.getElementById("prompt");
const resultArea = document.getElementById("resultArea");
const resultText = document.getElementById("resultText");
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error");
const copyBtn = document.getElementById("copyBtn");
const tweetBtn = document.getElementById("tweetBtn");
const meta = document.getElementById("meta");
const copyLinkBtn = document.getElementById("copyLinkBtn");
const shareBtn = document.getElementById("shareBtn");
const lengthToggle = document.getElementById("lengthToggle");
const hardToggle = document.getElementById("hardToggle");

const API_URL = "http://localhost:3000/roast";
const USE_BACKEND = true;

function show(el) {
  el.classList.remove("hidden");
}
function hide(el) {
  el.classList.add("hidden");
}

async function roast() {
  hide(errorEl);

  const text = promptEl.value.trim();
  if (!text) {
    showError("Scrie ceva, frate. Ce vrei să-ți spun? 😅");
    return;
  }

  show(loadingEl);
  hide(resultArea);
  hide(errorEl);

  const payload = {
    text, // ✅ trimis corect către backend
    long: lengthToggle.checked,
    hard: hardToggle.checked
  };

  try {
    let roastText;

    if (USE_BACKEND) {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error(await res.text());

      const data = await res.json();
      roastText =
        data.roast ||
        "🤖 N-am reușit să te roastez acum, încearcă din nou.";
    } else {
      roastText = localRoast(text);
      await new Promise((r) => setTimeout(r, 500));
    }

    resultText.textContent = roastText;
    meta.textContent = `Prompt: "${truncate(text, 60)}" • Mode: ${
      hardToggle.checked ? "Hard 🔥" : "Normal 😎"
    } • ${lengthToggle.checked ? "Glumă lungă" : "Glumă scurtă"}`;

    show(resultArea);
  } catch (err) {
    showError(err.message || "A fost o eroare misterioasă 🫠");
  } finally {
    hide(loadingEl);
  }
}

function showError(msg) {
  errorEl.textContent = msg;
  show(errorEl);
}

copyBtn.addEventListener("click", async () => {
  const text = resultText.textContent;
  if (!text) return;
  await navigator.clipboard.writeText(text);
  copyBtn.textContent = "✅ Copiat!";
  setTimeout(() => (copyBtn.textContent = "Copy"), 1200);
});

tweetBtn.addEventListener("click", () => {
  const text = resultText.textContent || "";
  const url = location.href;
  const share = encodeURIComponent(`${text}\n\nTry PinguRoaster: ${url}`);
  window.open(
    `https://twitter.com/intent/tweet?text=${share}`,
    "_blank"
  );
});

roastBtn.addEventListener("click", roast);

copyLinkBtn.addEventListener("click", async (e) => {
  e.preventDefault();
  await navigator.clipboard.writeText(location.href);
  copyLinkBtn.textContent = "✅ Copied!";
  setTimeout(() => (copyLinkBtn.textContent = "Copy link"), 1200);
});

shareBtn.addEventListener("click", (e) => {
  e.preventDefault();
  if (navigator.share) {
    navigator
      .share({
        title: "PinguRoaster",
        text: "Try this AI roast bot 🔥",
        url: location.href
      })
      .catch(() => {});
  } else {
    copyLinkBtn.click();
  }
});

function truncate(s, n) {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}

function localRoast(prompt) {
  const normal = [
    `Bro, ești genul de om care apasă “Send” și apoi citește mesajul de 6 ori să vadă dacă a greșit.`,
    `Ai atâta carismă cât un tutorial de Excel filmat în 240p.`,
    `Ești genul de vibe care strică WiFi-ul doar stând aproape de router.`
  ];
  const hard = [
    `Frate, ai atâta farmec cât un update Windows la 3 dimineața.`,
    `Ești dovada vie că și copy-paste-ul poate da eroare.`,
    `Dacă personalitatea ta era un snack, era “Pufulet fără sare și fără surpriză”.`
  ];
  const pool = hardToggle.checked ? hard : normal;
  const rand = pool[Math.floor(Math.random() * pool.length)];
  return `${rand}\n\n(Prompt: "${prompt}")`;
}
