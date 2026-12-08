(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The nine personal photos included in this ZIP.
  const photoFiles = [
    "yuna-memory-1.jpg",
    "yuna-memory-2.jpg",
    "yuna-memory-3.jpg",
    "yuna-memory-4.jpg",
    "yuna-memory-5.jpg",
    "yuna-memory-6.jpg",
    "yuna-memory-7.jpg",
    "yuna-memory-8.jpg",
    "yuna-memory-9.jpg"
  ];
  const photoBase = "";
  const captions = [
    "A little moment, a lovely smile, and a memory worth keeping. ❤️",
    "Even the simplest moments can become special memories. ✨",
    "A quiet frame, a thousand little things to remember. 🥹",
    "Some moments are beautiful simply because we shared them. 🤍",
    "A day out, a familiar smile, and a memory to keep. ❤️",
    "A lovely moment that still feels warm. 🌷",
    "A tiny memory, saved with a big smile. 💗",
    "Ordinary days become special in the right company. ✨",
    "One more photograph, one more reason to be grateful. 🐧"
  ];

  // Tiny SVG penguins are drawn locally; no external art library is needed.
  function penguinMarkup(scarf = "#ff8fb3") {
    return `<svg viewBox="0 0 100 120" role="img" aria-label="Cute little penguin">
      <ellipse cx="50" cy="62" rx="35" ry="46" fill="#17243d"/>
      <ellipse cx="50" cy="70" rx="25" ry="33" fill="#fffafc"/>
      <ellipse cx="18" cy="67" rx="9" ry="25" fill="#263653" transform="rotate(18 18 67)"/>
      <ellipse cx="82" cy="67" rx="9" ry="25" fill="#263653" transform="rotate(-18 82 67)"/>
      <ellipse cx="38" cy="43" rx="5.5" ry="7" fill="#fff"/>
      <ellipse cx="62" cy="43" rx="5.5" ry="7" fill="#fff"/>
      <circle class="eye" cx="39" cy="44" r="3" fill="#17243d"/>
      <circle class="eye" cx="63" cy="44" r="3" fill="#17243d"/>
      <path d="M45 53 Q50 59 55 53 Q50 64 45 53" fill="#ffb347"/>
      <path d="M25 29 Q50 17 75 29 L72 37 Q50 29 28 37Z" fill="${scarf}"/>
      <path d="M65 33 L72 52 L62 55 L57 35Z" fill="${scarf}"/>
      <ellipse cx="36" cy="108" rx="12" ry="5" fill="#ffb347"/>
      <ellipse cx="64" cy="108" rx="12" ry="5" fill="#ffb347"/>
      <circle cx="31" cy="54" r="3" fill="#ffb5c8" opacity=".8"/>
      <circle cx="69" cy="54" r="3" fill="#ffb5c8" opacity=".8"/>
    </svg>`;
  }
  document.querySelectorAll(".peng").forEach(el => {
    const scarf = el.dataset.scarf || "#ff8fb3";
    el.innerHTML = penguinMarkup(scarf);
  });

  // Snowfall canvas.
  const snow = $("snow");
  const ctx = snow?.getContext("2d");
  let flakes = [];
  function resizeSnow() {
    if (!snow || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    snow.width = Math.round(innerWidth * dpr);
    snow.height = Math.round(innerHeight * dpr);
    snow.style.width = innerWidth + "px";
    snow.style.height = innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({length: Math.min(100, Math.round(innerWidth / 7))}, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      r: Math.random() * 2.5 + .6, v: Math.random() * 1.1 + .35,
      drift: Math.random() * .7 - .35, a: Math.random() * .65 + .25
    }));
  }
  function drawSnow() {
    if (!ctx) return;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const f of flakes) {
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${f.a})`; ctx.fill();
      f.y += f.v; f.x += f.drift + Math.sin(f.y / 35) * .22;
      if (f.y > innerHeight + 5) { f.y = -5; f.x = Math.random() * innerWidth; }
      if (f.x < -5) f.x = innerWidth + 5;
      if (f.x > innerWidth + 5) f.x = -5;
    }
    requestAnimationFrame(drawSnow);
  }
  resizeSnow(); drawSnow();
  window.addEventListener("resize", resizeSnow, {passive:true});

  // Web Audio sound effects: generated locally after a user gesture.
  let audioCtx = null;
  function audioReady() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }
  function tone(freq, duration=.16, type="sine", volume=.045, endFreq=null, delay=0) {
    const ac = audioReady(); if (!ac) return;
    const start = ac.currentTime + delay;
    const osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, start);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(1,endFreq), start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(.001, start + duration);
    osc.connect(gain); gain.connect(ac.destination);
    osc.start(start); osc.stop(start + duration + .02);
  }
  function sound(kind="tap") {
    const patterns = {
      tap: [[520,.08,"sine",.025,660,0]],
      step: [[190,.07,"triangle",.035,130,0],[250,.06,"sine",.02,190,.09]],
      jump: [[300,.12,"sine",.035,680,0]],
      slide: [[500,.22,"sawtooth",.012,180,0]],
      chirp: [[880,.09,"sine",.025,1200,0],[1100,.11,"sine",.02,1450,.11]],
      cry: [[420,.2,"sine",.025,240,0],[360,.24,"sine",.018,200,.2]],
      bump: [[170,.09,"triangle",.04,90,0]],
      star: [[660,.45,"sine",.03,1250,0],[990,.5,"sine",.025,1550,.18]],
      land: [[180,.28,"triangle",.05,70,0],[780,.35,"sine",.03,1200,.13]],
      sparkle: [[1100,.18,"sine",.025,1550,0],[1450,.2,"sine",.02,1850,.1]],
      storm: [[260,.7,"sawtooth",.012,110,0]],
      party: [[660,.18,"sine",.03,880,0],[880,.2,"sine",.03,1100,.13],[990,.24,"sine",.03,1320,.27]],
      blow: [[480,.35,"sine",.025,150,0]],
      cut: [[360,.12,"triangle",.035,220,0],[700,.18,"sine",.025,980,.12]],
      page: [[420,.16,"sine",.025,820,0]]
    };
    (patterns[kind] || patterns.tap).forEach(p => tone(...p));
  }

  // Music is optional until the owner's original MP3 is placed in the expected path.
  const bgMusic = $("bgMusic"), musicButton = $("musicButton");
  let musicEnabled = true;
  async function startMusic() {
    if (!bgMusic || !musicEnabled) return;
    try { await bgMusic.play(); musicButton?.classList.remove("off"); }
    catch (_) { musicButton?.classList.add("off"); }
  }
  musicButton?.addEventListener("click", async () => {
    musicEnabled = !musicEnabled;
    if (!musicEnabled) { bgMusic?.pause(); musicButton.classList.add("off"); }
    else { await startMusic(); }
    sound("tap");
  });

  function showScene(id) {
    document.querySelectorAll(".scene").forEach(s => s.classList.remove("on","out"));
    const scene = $(id);
    scene?.classList.add("on");
    if (scene) scene.scrollTop = 0;
  }
  function burst(x, y, count=18, glyph="✨") {
    const fx = $("fx"); if (!fx) return;
    for (let i=0;i<count;i++) {
      const bit = document.createElement("span");
      bit.textContent = glyph;
      bit.style.left = x + "px"; bit.style.top = y + "px";
      bit.style.setProperty("--dx", (Math.random()*220-110)+"px");
      bit.style.setProperty("--dy", (Math.random()*-190-20)+"px");
      bit.style.animationDelay = (Math.random()*.18)+"s";
      fx.appendChild(bit); setTimeout(()=>bit.remove(),1900);
    }
  }
  function flash() { const f=$("flash"); f?.classList.remove("on"); void f?.offsetWidth; f?.classList.add("on"); }

  // Consistent tactile feedback for controls; specific actions may layer their own tones.
  document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button && button.id !== "musicButton") sound("tap");
  }, {passive:true});

  // Prologue: one continuous timed scene, with motion rather than separate slides.
  let prologueStarted = false;
  async function runPrologue() {
    if (prologueStarted) return;
    prologueStarted = true;
    const scene=$("prologue"), star=$("star"), left=$("pgL"), right=$("pgR"), msg=$("pMsg");
    showScene("prologue");
    left?.classList.add("playing"); right?.classList.add("playing");
    sound("chirp");
    await wait(reducedMotion ? 500 : 1700);
    left?.classList.remove("playing"); right?.classList.remove("playing");
    left?.classList.add("sliding"); right?.classList.add("sliding"); sound("slide");
    await wait(reducedMotion ? 350 : 1250);
    left?.classList.remove("sliding"); right?.classList.remove("sliding");
    star?.classList.add("show"); sound("star");
    await wait(reducedMotion ? 300 : 1250);
    left?.classList.add("look"); right?.classList.add("look");
    star?.classList.add("fall"); sound("star");
    await wait(reducedMotion ? 400 : 2350);
    star?.classList.remove("fall"); star?.classList.add("land");
    left?.classList.add("scared"); right?.classList.add("scared");
    left?.style.setProperty("--back","-18px"); right?.style.setProperty("--back","18px");
    sound("land"); burst(innerWidth*.5, innerHeight*.72, 30, "✨");
    await wait(reducedMotion ? 200 : 650);
    flash(); scene?.classList.add("storm"); sound("storm");
    await wait(reducedMotion ? 250 : 1750);
    scene?.classList.remove("storm");
    left?.classList.remove("scared","look"); right?.classList.remove("scared","look");
    left?.classList.add("walk"); right?.classList.add("walk");
    if (left) left.style.left="43%"; if (right) right.style.left="57%";
    sound("step"); await wait(reducedMotion ? 300 : 1700);
    left?.classList.remove("walk"); right?.classList.remove("walk");
    left?.classList.add("look"); right?.classList.add("look");
    star?.classList.add("land");
    sound("chirp"); burst(innerWidth*.5, innerHeight*.7, 22, "⭐");
    await wait(reducedMotion ? 250 : 700);
    msg?.classList.add("show"); sound("party");
  }

  $("startBtn")?.addEventListener("click", async () => {
    $("start")?.classList.add("hide");
    audioReady(); startMusic(); sound("page");
    await runPrologue();
  });
  $("goInside")?.addEventListener("click", async () => {
    sound("star"); burst(innerWidth/2, innerHeight*.72, 40, "⭐");
    $("prologue")?.classList.add("zoom");
    await wait(reducedMotion ? 100 : 1450);
    showScene("l1"); sound("page"); startMusic();
  });

  // Level 1: blow candles, then cut cake to unlock the next level.
  const cake=$("cake"), blowBtn=$("blowBtn"), cutBtn=$("cutBtn"), next1=$("n1");
  blowBtn?.addEventListener("click", () => {
    if (cake?.classList.contains("out-c")) return;
    cake?.classList.add("out-c"); sound("blow");
    burst(innerWidth/2, innerHeight*.54, 16, "💨");
    blowBtn.classList.add("hide"); cutBtn?.classList.remove("hide");
  });
  cutBtn?.addEventListener("click", () => {
    cake?.classList.add("cut"); sound("cut");
    burst(innerWidth/2, innerHeight*.55, 20, "🍰");
    cutBtn.classList.add("hide"); next1?.classList.remove("hide");
  });
  next1?.addEventListener("click", () => { showScene("l2"); sound("page"); });

  // Level 2: playful and affectionate, with no guilt or pressure.
  const askPeng=$("askPeng"), pleaseYes=$("pleaseYes"), sadNote=$("sadNote"), n2=$("n2");
  $("noBtn")?.addEventListener("click", () => {
    askPeng?.classList.add("cry"); askPeng?.classList.add("tears");
    pleaseYes?.classList.remove("hide"); sadNote?.classList.remove("hide");
    sound("cry");
    setTimeout(()=>{ askPeng?.classList.remove("cry","tears"); }, 1500);
  });
  $("yesBtn")?.addEventListener("click", () => {
    askPeng?.classList.remove("cry","tears");
    pleaseYes?.classList.add("hide"); sadNote?.classList.add("hide");
    $("q").textContent = "Yay! The penguins have a little surprise for you! 🐧💖";
    sound("party"); burst(innerWidth/2, innerHeight*.43, 25, "💗");
    n2?.classList.remove("hide");
  });
  n2?.addEventListener("click", () => { showScene("l3"); sound("page"); });

  // Level 3: envelope reveals the sincere letter.
  const env=$("env"), letter=$("letter"), n3=$("n3");
  function openLetter() {
    if (!letter?.classList.contains("hide")) return;
    env?.classList.add("opened"); letter?.classList.remove("hide");
    sound("sparkle"); burst(innerWidth/2, innerHeight*.35, 18, "💌");
    n3?.classList.remove("hide");
  }
  env?.addEventListener("click", openLetter);
  env?.setAttribute("role","button"); env?.setAttribute("tabindex","0");
  env?.addEventListener("keydown", e => { if (e.key==="Enter" || e.key===" ") { e.preventDefault(); openLetter(); }});
  n3?.addEventListener("click", () => { showScene("l4"); sound("page"); });

  // Level 4: personal photos, shuffled while captions stay paired.
  const grid=$("grid"), progress=$("prog"), n4=$("n4");
  const memories=photoFiles.map((file,i)=>({src:photoBase+file,caption:captions[i],file})); 
  for (let i=memories.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1)); [memories[i],memories[j]]=[memories[j],memories[i]];
  }
  let revealed=0;
  function updateProgress() {
    if (progress) progress.textContent=`${revealed} / ${memories.length} revealed`;
    if (revealed===memories.length) n4?.classList.remove("hide");
  }
  function makeScratchCard(item, index) {
    const card=document.createElement("article"); card.className="card"; card.tabIndex=0;
    const img=document.createElement("img"); img.src=item.src; img.alt=`Personal memory ${index+1}`; img.loading="lazy";
    img.onerror=()=>{ img.alt="Photo could not load — check your internet connection"; img.style.opacity=".15"; };
    const placeholder=document.createElement("div"); placeholder.className="ph"; placeholder.textContent="🐧✨";
    const cap=document.createElement("div"); cap.className="cap"; cap.textContent=item.caption;
    const canvas=document.createElement("canvas"); canvas.setAttribute("aria-label","Scratch this card to reveal the photo");
    card.append(img,placeholder,cap,canvas); grid?.appendChild(card);
    const c=canvas.getContext("2d"); let drawing=false,done=false,checks=0;
    function setup() {
      const r=card.getBoundingClientRect(); if (!r.width || !r.height) return;
      const dpr=Math.min(devicePixelRatio||1,2);
      canvas.width=Math.round(r.width*dpr); canvas.height=Math.round(r.height*dpr);
      c.setTransform(dpr,0,0,dpr,0,0); c.globalCompositeOperation="source-over";
      const grad=c.createLinearGradient(0,0,r.width,r.height);
      grad.addColorStop(0,"#b8dce9"); grad.addColorStop(.52,"#d6c8f3"); grad.addColorStop(1,"#f6b5cf");
      c.fillStyle=grad; c.fillRect(0,0,r.width,r.height);
      c.fillStyle="#fff"; c.textAlign="center"; c.font="700 14px system-ui";
      c.fillText("A little memory is hiding",r.width/2,r.height/2-5);
      c.font="26px system-ui"; c.fillText("✨ 🐧 ✨",r.width/2,r.height/2+31);
      c.globalCompositeOperation="destination-out";
    }
    function scratch(e) {
      if (!drawing || done) return;
      const r=canvas.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
      c.beginPath(); c.arc(x,y,Math.max(19,r.width*.075),0,Math.PI*2); c.fill();
      checks++;
      if (checks%12===0) sound("tap");
    }
    function reveal() {
      if (done) return;
      done=true; card.classList.add("done"); canvas.classList.add("gone");
      sound("sparkle"); revealed++; updateProgress();
      setTimeout(()=>canvas.remove(),850);
    }
    canvas.addEventListener("pointerdown",e=>{drawing=true;canvas.setPointerCapture(e.pointerId);scratch(e);});
    canvas.addEventListener("pointermove",scratch);
    ["pointerup","pointercancel","lostpointercapture"].forEach(ev=>canvas.addEventListener(ev,()=>drawing=false));
    canvas.addEventListener("pointerup",()=>{
      if (done) return;
      try {
        const data=c.getImageData(0,0,canvas.width,canvas.height).data;
        let clear=0; for(let k=3;k<data.length;k+=4) if(data[k]<35) clear++;
        if(clear/(data.length/4)>.34) reveal();
      } catch(_) {}
    });
    card.addEventListener("dblclick",reveal);
    img.addEventListener("load",()=>{placeholder.remove();},{once:true});
    if (img.complete && img.naturalWidth) placeholder.remove();
    requestAnimationFrame(setup);
    window.addEventListener("resize",()=>{if(!done)setup();},{passive:true});
  }
  memories.forEach(makeScratchCard);
  updateProgress();
  n4?.addEventListener("click",()=>{showScene("l5");sound("party");burst(innerWidth/2,innerHeight*.42,30,"❤️");});

  // Finale replay.
  $("again")?.addEventListener("click",()=>{
    prologueStarted=false;
    $("prologue")?.classList.remove("zoom");
    $("star")?.classList.remove("show","fall","land");
    $("pMsg")?.classList.remove("show");
    $("pgL")?.classList.remove("playing","sliding","look","scared","walk");
    $("pgR")?.classList.remove("playing","sliding","look","scared","walk");
    cake?.classList.remove("out-c","cut");
    blowBtn?.classList.remove("hide"); cutBtn?.classList.add("hide"); next1?.classList.add("hide");
    $("q").textContent="Yuna… can the penguins show you a little surprise? 🥺";
    pleaseYes?.classList.add("hide"); sadNote?.classList.add("hide"); n2?.classList.add("hide");
    letter?.classList.add("hide"); env?.classList.remove("opened"); n3?.classList.add("hide");
    showScene("prologue"); runPrologue(); sound("page");
  });
})();
atchCard);
  updateProgress();
  n4?.addEventListener("click",()=>{showScene("l5");sound("party");burst(innerWidth/2,innerHeight*.42,30,"❤️");});

  // Finale 