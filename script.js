(() => {
  const field = document.querySelector(".sparkle-field");
  const page = document.body.dataset.page || "home";
  const symbols = page === "partner" ? ["💗","✨","💕","🌸","♡"] :
                  page === "bestfriend" ? ["🦋","✨","💙","⭐","☁️"] :
                  page === "brother" ? ["🎈","⭐","😂","💛","🎉"] :
                  ["💗","✨","🦋","🎈","⭐"];

  // Gentle, original chime-like ambient music made in the browser (no external audio files).
  let audioCtx = null, musicTimer = null, musicOn = false, noteIndex = 0;
  const notes = [261.63,329.63,392.00,329.63,293.66,349.23,440.00,349.23];
  function playNote() {
    if (!audioCtx || !musicOn) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;
    osc.type = "sine";
    osc.frequency.value = notes[noteIndex++ % notes.length];
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(now); osc.stop(now + 1.2);
  }
  async function toggleMusic(button) {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) { button.querySelector("span").textContent = "Music unavailable"; return; }
      audioCtx = new AudioContextClass();
    }
    if (musicOn) {
      musicOn = false;
      clearInterval(musicTimer);
      if (audioCtx.state === "running") await audioCtx.suspend();
      button.setAttribute("aria-pressed","false");
      button.innerHTML = '♫ <span>Play music</span>';
    } else {
      await audioCtx.resume();
      musicOn = true; playNote();
      musicTimer = setInterval(playNote, 620);
      button.setAttribute("aria-pressed","true");
      button.innerHTML = '♪ <span>Mute music</span>';
    }
  }

  document.querySelectorAll(".music-toggle").forEach(button =>
    button.addEventListener("click", () => toggleMusic(button))
  );

  function sprinkle() {
    if (!field || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = document.createElement("span");
    el.className = "floaty";
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.left = Math.random() * 100 + "%";
    el.style.setProperty("--dur", (7 + Math.random() * 7) + "s");
    el.style.setProperty("--size", (13 + Math.random() * 17) + "px");
    field.appendChild(el);
    setTimeout(() => el.remove(), 15000);
  }
  if (field) {
    for (let i=0;i<12;i++) setTimeout(sprinkle, i*350);
    setInterval(sprinkle, 850);
  }

  function confettiBurst() {
    const bits = ["💖","✨","🎉","🌟","💕","🦋","🎊"];
    for (let i=0;i<34;i++) {
      const el = document.createElement("span");
      el.className = "confetti";
      el.textContent = bits[Math.floor(Math.random()*bits.length)];
      el.style.left = Math.random()*100 + "vw";
      el.style.setProperty("--dur",(1.8+Math.random()*2.2)+"s");
      el.style.setProperty("--drift",(-100+Math.random()*200)+"px");
      el.style.fontSize=(13+Math.random()*18)+"px";
      document.body.appendChild(el);
      setTimeout(()=>el.remove(),4300);
    }
  }

  const reveal = document.querySelector(".reveal-btn");
  const surprise = document.querySelector(".surprise");
  if (reveal && surprise) reveal.addEventListener("click", () => {
    surprise.hidden = !surprise.hidden;
    reveal.textContent = surprise.hidden ? "One more surprise ✨" : "Hide surprise ♡";
    if (!surprise.hidden) confettiBurst();
  });

  const editBtn = document.querySelector(".edit-btn");
  const message = document.querySelector(".letter-content");
  const hint = document.querySelector(".edit-hint");
  if (editBtn && message) {
    const key = "little-wishes-" + page;
    const saved = localStorage.getItem(key);
    if (saved) message.innerHTML = saved;
    editBtn.addEventListener("click", () => {
      const editing = message.getAttribute("contenteditable") === "true";
      if (editing) {
        message.setAttribute("contenteditable","false");
        localStorage.setItem(key,message.innerHTML);
        editBtn.textContent = "✏️ Edit message";
        hint.hidden = true;
      } else {
        message.setAttribute("contenteditable","true");
        message.focus();
        editBtn.textContent = "💾 Save changes";
        hint.hidden = false;
      }
    });
  }

  const copyBtn = document.querySelector(".copy-btn");
  if (copyBtn && message) copyBtn.addEventListener("click", async () => {
    const text = message.innerText.trim();
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = "Copied! 💗";
      setTimeout(()=>copyBtn.textContent="♡ Copy wish",1800);
    } catch {
      const area = document.createElement("textarea");
      area.value=text; document.body.appendChild(area); area.select();
      document.execCommand("copy"); area.remove();
      copyBtn.textContent = "Copied! 💗";
      setTimeout(()=>copyBtn.textContent="♡ Copy wish",1800);
    }
  });
})();