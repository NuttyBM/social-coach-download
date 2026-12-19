/* Social Coach web version. Content comes from data.js, exported from the Android app.
   Everything you enter stays in this browser (localStorage). Nothing is sent anywhere. */
(function () {
  "use strict";
  const D = window.DATA;
  const app = document.getElementById("app");

  // ---------------------------------------------------------------- helpers
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const hex = (n) => "#" + ((Number(n) >>> 0) & 0xffffff).toString(16).padStart(6, "0");
  const get = (k, d) => { try { const v = localStorage.getItem("sc." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem("sc." + k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
  const go = (h) => { location.hash = h; };
  const cat = (id) => D.categories.find((c) => c.id === id);
  const kidType = (id) => D.kidTypes.find((t) => t.id === id);
  const SKILL_COLORS = ["#FF6B6B", "#F4B400", "#2BB673", "#4D96FF", "#9B5DE5", "#FF9F1C"];
  const LEVEL_COLORS = { Natural: "#9B5DE5", Pro: "#2BB673", Solid: "#4D96FF", Rising: "#FF9F1C", Rookie: "#FF6B6B" };
  const levelFor = (t) => (t >= 90 ? "Natural" : t >= 75 ? "Pro" : t >= 60 ? "Solid" : t >= 40 ? "Rising" : "Rookie");
  const C = { art: "#7B2CBF", enc: "#2BB673", hz: "#E85D04", family: "#0096C7", ink: "#2D2A32", focus: "#FF9F1C", style: "#7B2CBF", talk: "#F15BB5", learn: "#4D96FF" };
  const BIZ = ["interviews", "hiring", "sales"], FAM = ["family"];
  const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  const ul = (items) => "<ul>" + items.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>";
  const card = (title, inner, bg, tc) => `<div class="card"${bg ? ` style="background:${bg}"` : ""}>${title ? `<h3${tc ? ` style="color:${tc}"` : ""}>${esc(title)}</h3>` : ""}${inner}</div>`;
  const tint = (c, a) => `color-mix(in srgb, ${c} ${Math.round(a * 100)}%, #fff)`;
  const header = (title, color) => `<div class="hdr" style="background:${color}"><button aria-label="Back" data-back>‹</button><h2>${esc(title)}</h2></div>`;
  const quizResult = (picks) => { const n = [0, 0, 0, 0]; picks.forEach((p) => { if (p >= 0) n[p]++; }); return n.indexOf(Math.max(...n)); };
  const allPrinciples = () => [].concat(D.principles, D.encouragePrinciples, D.hormoziPrinciples);
  const isStandalone = () => window.navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches;

  function focusWeek() {
    let start = get("focusStart", 0);
    if (!start) { start = Date.now(); put("focusStart", start); }
    const w = Math.floor((Date.now() - start) / (7 * 864e5));
    return D.focusWeeks[w % D.focusWeeks.length];
  }

  // ---------------------------------------------------------------- screens
  const screens = {};

  screens.home = () => {
    const tab = get("tab", 1);
    const tabs = ["💼 Business", "💬 Social", "👨‍👩‍👧 Family"];
    const big = (label, sub, color, href) => `<button class="big" style="background:${color}" data-go="${href}"><b>${esc(label)}</b><span>${esc(sub)}</span></button>`;
    let h = `<div class="top"><h1>Social Coach</h1><button class="iconbtn" data-go="#/learn">📚 Learn</button><button class="iconbtn" data-go="#/history" aria-label="My scorecards">📊</button><button class="iconbtn" data-go="#/about" aria-label="About">ⓘ</button></div>`;
    h += `<div class="tabs">${tabs.map((t, i) => `<button class="${i === tab ? "on" : ""}" data-tab="${i}">${t}</button>`).join("")}</div><div class="body">`;
    if (!isStandalone() && !get("hideInstall", false)) {
      h += `<div class="banner"><button class="x" data-hideinstall aria-label="Dismiss">✕</button><b>📲 Put it on your home screen</b>On iPhone: tap the Share button in Safari, then <b style="display:inline">Add to Home Screen</b>. It opens like an app.</div>`;
    }
    if (tab === 0) {
      h += big("🎤 Practice a presentation", "Talk out loud: pace, filler words, and tips", C.talk, "#/talk/speaking");
      h += big("🧠 Art of the Sale", "Helping people decide, ethically", C.art, "#/principles/art");
      h += big("🔥 Hormozi Sales Playbook", "CLOSER, offers, objection layers", C.hz, "#/principles/hz");
      h += big("🎭 Roleplay scenarios", "Practice with a friend playing the other side", "#F4B400", "#/roleplays");
    } else if (tab === 1) {
      const fw = focusWeek();
      h += big("🎯 This week: " + fw.title, fw.why + " (" + fw.source + ")", C.focus, "#/focus");
      h += `<button class="big" style="background:${C.ink}" data-go="#/talk/social"><b>🎙️ Practice out loud</b><span>Talk through a practice prompt and get pace and filler-word feedback</span></button>`;
      h += big("🎭 Roleplay scenarios", "Practice with a friend playing the other side", "#F4B400", "#/roleplays");
      h += big("🌱 Encouraging Others", "Help people believe in themselves", C.enc, "#/principles/enc");
      const mine = kidType(get("myStyle", null));
      h += big("🪞 My style", mine ? `You're a ${mine.name}. See what that means.` : "Take the 1-minute quiz", C.style, "#/mystyle");
    } else {
      h += big("👨‍👩‍👧 Parents & Kids", "Talk to each kid in the way that fits them", C.family, "#/family");
      h += big("🌱 Encouraging Others", "Help your kids believe in themselves", C.enc, "#/principles/enc");
    }
    const cats = D.categories.filter((c) => (tab === 0 ? BIZ.includes(c.id) : tab === 2 ? FAM.includes(c.id) : !BIZ.includes(c.id) && !FAM.includes(c.id)));
    h += `<div class="h2">Topics and practice</div>`;
    h += cats.map((c) => `<button class="cat" style="background:${hex(c.color)}" data-go="#/cat/${c.id}"><span class="em">${c.emoji}</span><div><b>${esc(c.name)}</b><span>${esc(c.tagline)}</span></div></button>`).join("");
    return h + `<p class="muted" style="text-align:center;margin-top:16px">Your notes and scores stay on this phone.</p></div>`;
  };

  screens.cat = (id, sub) => {
    const c = cat(id); if (!c) return screens.home();
    const color = hex(c.color);
    const t = Number(sub || 0);
    let h = header(c.emoji + "  " + c.name, color);
    h += `<div class="tabs" style="--tc:${color};background:#fff">${["Topics", "Practice", "Score"].map((l, i) => `<button class="${i === t ? "on" : ""}" data-go="#/cat/${id}/${i}" data-replace>${l}</button>`).join("")}</div><div class="body">`;
    if (t === 0) {
      h += `<p class="muted">${esc(c.tagline)}. The first three are the easiest, friendliest starters.</p>`;
      const custom = get("custom." + id, []);
      c.topics.forEach((tp, i) => {
        if (i === 3) h += `<div class="h2">More topics</div>`;
        h += `<button class="row" data-go="#/topic/${id}/${i}">${i < 3 ? `<span class="pill" style="background:${color}">Top ${i + 1}</span>` : ""}<div><b>${esc(tp.title)}</b><small>${tp.points.length} talking points · ${tp.questions.length} questions</small></div></button>`;
      });
      h += `<div class="h2">My topics</div>`;
      custom.forEach((tp, i) => { h += `<button class="row" data-go="#/topic/${id}/c${i}"><div><b>${esc(tp.title)}</b><small>${tp.points.length} notes</small></div></button>`; });
      h += `<div class="card"><h3>Add a topic of your own</h3><input type="text" id="ct" placeholder="Topic, like 'New coffee shop downtown'"><textarea id="cp" rows="3" style="margin-top:8px" placeholder="Talking points, one per line (optional)"></textarea><button class="btn" style="background:${color};margin-top:8px" data-addtopic="${id}">Add topic</button></div>`;
    } else if (t === 1) {
      h += `<p class="muted">Pick one, try it in a real conversation (or out loud), then score yourself.</p>`;
      h += c.prompts.map((p, i) => card("", `<p><b style="color:${color}">${i + 1}.</b> ${esc(p)}</p>`)).join("");
      h += `<button class="btn" style="background:${C.ink}" data-go="#/talk/${id}">🎙️ Practice out loud</button>`;
      h += `<button class="btn" style="background:${color}" data-go="#/rate/${id}">Score myself</button>`;
    } else {
      h += `<p class="muted">The six skills you're scored on, and why each one matters.</p>`;
      c.skills.forEach((s, i) => { h += card(s.name, `<p>${esc(s.tip)}</p><p class="muted">— ${esc(s.source)}</p>`, tint(SKILL_COLORS[i % 6], 0.13), SKILL_COLORS[i % 6]); });
      const mine = get("scores", []).filter((e) => e.cat === id);
      if (mine.length) h += `<div class="h2">My scorecards</div>` + mine.slice().reverse().map((e) => scoreRow(e)).join("");
      h += `<button class="btn" style="background:${color}" data-go="#/rate/${id}">Score myself</button>`;
    }
    return h + "</div>";
  };

  screens.topic = (id, idx) => {
    const c = cat(id); if (!c) return screens.home();
    const color = hex(c.color);
    const custom = String(idx).startsWith("c");
    const tp = custom ? get("custom." + id, [])[Number(idx.slice(1))] : c.topics[Number(idx)];
    if (!tp) return screens.cat(id);
    let h = header(c.name, color) + `<div class="body"><h1 style="margin:0;font-size:26px">${esc(tp.title)}</h1>`;
    if (tp.points.length) h += card("💡 Talking points", ul(tp.points), "", color);
    if (tp.questions && tp.questions.length) h += card("❓ Questions to ask", tp.questions.map((q) => `<p>“${esc(q)}”</p>`).join(""), tint(color, 0.15));
    if (custom) h += `<button class="btn ghost" data-deltopic="${id}/${idx.slice(1)}">Delete this topic</button>`;
    return h + "</div>";
  };

  screens.rate = (id) => {
    const c = cat(id); if (!c) return screens.home();
    const color = hex(c.color);
    let h = header("Score myself", color) + `<div class="body"><p class="muted">Be honest. 1 = needs work, 10 = nailed it.</p>`;
    c.skills.forEach((s, i) => {
      const sc = SKILL_COLORS[i % 6];
      h += `<div class="card"><div style="display:flex"><b style="flex:1;color:${sc}">${esc(s.name)}</b><b id="v${i}" style="color:${sc};font-size:20px">5</b></div><input type="range" min="1" max="10" value="5" data-slider="${i}" style="accent-color:${sc}"></div>`;
    });
    const draft = sessionStorage.getItem("sc.talkNote") || "";
    h += `<textarea id="note" rows="3" placeholder="Notes (where, who, what went well)">${esc(draft)}</textarea>`;
    h += `<button class="btn" style="background:${color}" data-savescore="${id}">See my scorecard</button></div>`;
    return h;
  };

  function hexagon(scores, names) {
    const n = names.length, cx = 150, cy = 150, R = 95;
    const pt = (i, r) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    let s = `<svg viewBox="-55 0 410 300" width="100%" role="img" aria-label="Skill chart">`;
    for (let ring = 1; ring <= 5; ring++) s += `<polygon points="${names.map((_, i) => pt(i, (R * ring) / 5).join(",")).join(" ")}" fill="none" stroke="#EDE7E0" stroke-width="1.5"/>`;
    names.forEach((_, i) => { const [x, y] = pt(i, R); s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#EDE7E0"/>`; });
    s += `<polygon points="${scores.map((v, i) => pt(i, (R * v) / 10).join(",")).join(" ")}" fill="rgba(255,107,107,.28)" stroke="#FF6B6B" stroke-width="3" stroke-linejoin="round"/>`;
    scores.forEach((v, i) => { const [x, y] = pt(i, (R * v) / 10); s += `<circle cx="${x}" cy="${y}" r="5" fill="${SKILL_COLORS[i % 6]}"/>`; });
    names.forEach((nm, i) => {
      const [x, y] = pt(i, R + 24);
      const anchor = Math.abs(x - cx) < 5 ? "middle" : x > cx ? "start" : "end";
      const words = nm.split(" "); const lines = words.length > 2 ? [words.slice(0, 2).join(" "), words.slice(2).join(" ")] : [nm];
      s += `<text x="${x}" y="${y}" font-size="12" fill="#2D2A32" text-anchor="${anchor}" dominant-baseline="middle">${lines.map((l, k) => `<tspan x="${x}" dy="${k ? 13 : 0}">${esc(l)}</tspan>`).join("")}</text>`;
    });
    return s + "</svg>";
  }

  function progressLine(totals, color) {
    const w = 300, hgt = 110, n = totals.length;
    const pts = totals.map((t, i) => [12 + ((w - 24) * i) / Math.max(1, n - 1), hgt - 10 - ((hgt - 20) * t) / 100]);
    return `<svg viewBox="0 0 ${w} ${hgt}" width="100%"><polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${color}"/><text x="${p[0]}" y="${p[1] - 9}" font-size="11" text-anchor="middle" fill="#7A7380">${totals[i]}</text>`).join("")}</svg>`;
  }

  const total = (e) => Math.floor((e.scores.reduce((a, b) => a + b, 0) * 100) / (e.scores.length * 10));
  function scoreRow(e) {
    const c = cat(e.cat); const t = total(e);
    return `<button class="row" data-go="#/card/${e.time}"><span class="em">${c ? c.emoji : "📊"}</span><div style="flex:1"><b>${esc(c ? c.name : e.cat)} · ${t}/100</b><small>${fmtDate(e.time)}</small></div><span class="pill" style="background:${LEVEL_COLORS[levelFor(t)]}">${levelFor(t)}</span></button>`;
  }

  screens.card = (time) => {
    const all = get("scores", []);
    const e = all.find((x) => String(x.time) === String(time)); if (!e) return screens.history();
    const c = cat(e.cat); const color = hex(c.color); const t = total(e); const lvl = levelFor(t);
    const ranked = e.scores.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
    const lowest = e.scores.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v)[0];
    let h = header("Scorecard", color) + `<div class="body"><p class="muted" style="margin:0">${c.emoji} ${esc(c.name)} · ${fmtDate(e.time)}</p>`;
    h += `<div style="display:flex;align-items:center;gap:16px"><div style="width:96px;height:96px;border-radius:50%;background:${color};color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:36px;font-weight:800;line-height:1">${t}</span><small>of 100</small></div><div><div class="muted">Level</div><span class="pill" style="background:${LEVEL_COLORS[lvl]};font-size:22px">${lvl}</span></div></div>`;
    h += card("", hexagon(e.scores, c.skills.map((s) => s.name)));
    h += card("", c.skills.map((s, i) => `<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><span style="width:118px;font-size:14px">${esc(s.name)}</span><div class="bar"><i style="width:${e.scores[i] * 10}%;background:${SKILL_COLORS[i % 6]}"></i></div><b style="color:${SKILL_COLORS[i % 6]};width:22px;text-align:right">${e.scores[i]}</b></div>`).join(""));
    const recap = [];
    ranked.slice(0, 2).forEach((r) => recap.push("✅ " + c.skills[r.i].name + ": " + r.v + "/10. Nice work."));
    ranked.slice(2, 3).forEach((r) => recap.push("🌱 " + c.skills[r.i].name + " is coming along (" + r.v + "/10)."));
    recap.push("🎯 Try next time: " + c.skills[lowest.i].tip);
    h += card("Your recap", recap.map((r) => `<p>${esc(r)}</p>`).join(""), tint(color, 0.1), color);
    if (e.note) h += card("Notes", `<p style="white-space:pre-wrap">${esc(e.note)}</p>`);
    const sk = c.skills[lowest.i];
    h += card("Why it works: " + sk.name, `<p>${esc(sk.tip)}</p><p class="muted">— ${esc(sk.source)}</p>`, tint(SKILL_COLORS[lowest.i % 6], 0.15), SKILL_COLORS[lowest.i % 6]);
    const prompt = c.prompts[e.time % c.prompts.length];
    if (prompt) h += card("Practice idea", `<p>${esc(prompt)}</p>`, "", color);
    const past = all.filter((x) => x.cat === e.cat).sort((a, b) => a.time - b.time).slice(-10);
    if (past.length >= 2) h += `<div class="h2">📈 Progress (last ${past.length})</div>` + card("", progressLine(past.map(total), color));
    h += `<button class="btn ghost" data-delscore="${e.time}">Delete this scorecard</button>`;
    return h + "</div>";
  };

  screens.history = () => {
    const all = get("scores", []);
    let h = header("My scorecards", C.ink) + `<div class="body">`;
    if (!all.length) h += `<p class="muted">No scorecards yet. Open a category, tap Practice, then "Score myself".</p>`;
    return h + all.slice().reverse().map(scoreRow).join("") + "</div>";
  };

  // ---------------------------------------------------------------- practice out loud (mic)
  const FILLER = /\b(um+|uh+|erm|you know|i mean|basically|actually|literally|kind of|sort of)\b/gi;
  let talk = null; // { rec, stream, start, text, interim, timer, running }

  function stopTalk() {
    if (!talk) return;
    talk.running = false;
    try { talk.rec && talk.rec.stop(); } catch (e) { /* already stopped */ }
    if (talk.stream) talk.stream.getTracks().forEach((t) => t.stop());
    clearInterval(talk.timer);
  }

  screens.talk = (id) => {
    const c = cat(id) || cat("social");
    const color = hex(c.color);
    const prompts = c.prompts;
    const pi = Number(sessionStorage.getItem("sc.prompt." + c.id) || 0) % prompts.length;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    let h = header("Practice out loud", C.talk) + `<div class="body">`;
    h += `<div class="chips" style="--tc:${C.talk}">${D.categories.map((k) => `<button class="chip ${k.id === c.id ? "on" : ""}" data-go="#/talk/${k.id}" data-replace>${k.emoji} ${esc(k.name)}</button>`).join("")}</div>`;
    h += card("Your prompt", `<p style="font-size:17px">${esc(prompts[pi])}</p><button class="chip" data-nextprompt="${c.id}">Another prompt ↻</button>`, tint(color, 0.13), color);
    h += `<p class="muted">Say it out loud like you're really in the conversation. ${SR ? "Words are counted on this phone while the page is open; nothing is saved or sent." : "This browser can't count words, so you'll get a timer only."} Keep the screen on.</p>`;
    h += `<button class="btn" id="talkbtn" style="background:${C.talk}" data-talk="${c.id}">🎙️ Start talking</button>`;
    h += `<div class="stat"><div><b id="t-time">0:00</b><span class="muted">time</span></div><div><b id="t-wpm">–</b><span class="muted">words / min</span></div><div><b id="t-words">0</b><span class="muted">words</span></div><div><b id="t-fill">0</b><span class="muted">filler words</span></div></div>`;
    h += `<div class="live" id="t-live"><span class="muted">What you say shows up here.</span></div>`;
    h += `<div id="t-result"></div>`;
    return h + "</div>";
  };

  function talkStats() {
    const text = (talk.text + " " + talk.interim).trim();
    const words = text ? text.split(/\s+/).length : 0;
    const secs = Math.max(1, (Date.now() - talk.start) / 1000);
    const fillers = (text.match(FILLER) || []).length;
    return { text, words, secs, fillers, wpm: words && secs > 5 ? Math.round((words / secs) * 60) : 0 };
  }

  function paintTalk() {
    const s = talkStats();
    const m = Math.floor(s.secs / 60), sec = Math.floor(s.secs % 60);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("t-time", m + ":" + String(sec).padStart(2, "0"));
    set("t-words", s.words); set("t-fill", s.fillers); set("t-wpm", s.wpm || "–");
    const live = document.getElementById("t-live"); if (live && s.text) live.textContent = s.text;
  }

  async function startTalk(catId) {
    stopTalk();
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    talk = { start: Date.now(), text: "", interim: "", running: true, rec: null, stream: null, catId };
    document.getElementById("t-result").innerHTML = "";
    const live = document.getElementById("t-live"); live.innerHTML = '<span class="muted">Listening…</span>';
    if (SR) {
      const rec = new SR();
      rec.lang = "en-US"; rec.continuous = true; rec.interimResults = true;
      rec.onresult = (ev) => {
        let interim = "";
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const r = ev.results[i];
          if (r.isFinal) talk.text += " " + r[0].transcript; else interim += r[0].transcript;
        }
        talk.interim = interim; paintTalk();
      };
      rec.onerror = (ev) => {
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          live.innerHTML = '<span class="muted">The microphone or speech recognition is blocked. On iPhone: Settings → Safari → Microphone → Allow, and make sure Dictation is on (Settings → General → Keyboard → Enable Dictation). The timer still works.</span>';
          talk.rec = null;
        }
      };
      // iPhone stops listening after a pause; start again while the session is running.
      rec.onend = () => { if (talk && talk.running && talk.rec === rec) { talk.text += " " + talk.interim; talk.interim = ""; try { rec.start(); } catch (e) { /* ignore */ } } };
      talk.rec = rec;
      try { rec.start(); } catch (e) { talk.rec = null; }
    } else if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try { talk.stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { /* timer only */ }
    }
    talk.timer = setInterval(paintTalk, 500);
    const b = document.getElementById("talkbtn"); b.textContent = "⏹ Stop"; b.dataset.stop = "1";
  }

  function finishTalk() {
    if (!talk) return;
    const s = talkStats();
    stopTalk();
    const b = document.getElementById("talkbtn"); if (b) { b.textContent = "🎙️ Try again"; delete b.dataset.stop; }
    const wins = [], build = []; let next = "";
    if (s.secs >= 30) wins.push("You kept going for " + Math.round(s.secs) + " seconds. That's real practice.");
    if (s.wpm >= 110 && s.wpm <= 170) wins.push("Nice, easy pace (" + s.wpm + " words a minute).");
    if (s.words > 20 && s.fillers <= Math.max(1, s.words / 50)) wins.push("Hardly any filler words. Clean and confident.");
    if (s.wpm > 170) build.push("You were moving fast (" + s.wpm + " words a minute).");
    if (s.wpm && s.wpm < 110) build.push("Pace was on the slow side (" + s.wpm + " words a minute).");
    if (s.fillers > Math.max(1, s.words / 50)) build.push(s.fillers + " filler words. Most people never notice a few, but they add up.");
    if (s.wpm > 170) next = "Pause for one breath after each point. It sounds more confident, not less.";
    else if (s.fillers > Math.max(1, s.words / 50)) next = "When you feel an 'um' coming, just pause silently instead.";
    else if (s.secs < 30) next = "Go a little longer next time: aim for a full minute.";
    else next = "Add one question back to the other person, like you would in a real conversation.";
    if (!wins.length) wins.push("You did it out loud, which is the hardest part.");
    const recap = wins.slice(0, 3).map((w) => "✅ " + w).concat(build.slice(0, 2).map((w) => "🌱 " + w), ["🎯 Try next time: " + next]);
    sessionStorage.setItem("sc.talkNote", "Practice out loud: " + Math.round(s.secs) + "s, " + s.words + " words, " + (s.wpm || "?") + " wpm, " + s.fillers + " fillers");
    document.getElementById("t-result").innerHTML = card("Your recap", recap.map((r) => `<p>${esc(r)}</p>`).join(""), tint(C.talk, 0.1), C.talk) +
      `<button class="btn" style="background:${hex(cat(talk.catId).color)};margin-top:10px" data-go="#/rate/${talk.catId}">Score myself</button>`;
  }

  // ---------------------------------------------------------------- learn
  screens.learn = () => {
    let h = header("📚 Learn", C.learn) + `<div class="body">`;
    h += `<button class="big" style="background:#1B263B" data-go="#/academy"><b>🎓 Skill Academy</b><span>${D.tracks.length} skills, 5 levels each, short lessons with a drill</span></button>`;
    h += `<div class="h2">Time-tested books</div>`;
    h += D.books.map((b, i) => `<button class="row" data-go="#/book/${i}"><span class="em" style="width:10px;height:44px;border-radius:5px;background:${hex(b.color)}"></span><div><b>${esc(b.title)}</b><small>${esc(b.author)} · ${b.lessons.length} lessons</small></div></button>`).join("");
    return h + "</div>";
  };

  screens.book = (i) => {
    const b = D.books[Number(i)]; if (!b) return screens.learn();
    const color = hex(b.color);
    let h = header(b.title, color) + `<div class="body"><p class="muted" style="margin:0">${esc(b.author)}</p>${card("", `<p>${esc(b.intro)}</p>`)}`;
    h += b.lessons.map((l, k) => card((k + 1) + ". " + l.title, `<p>${esc(l.why)}</p><p><b style="color:${color}">Try this:</b> ${esc(l.tryThis)}</p>`)).join("");
    return h + "</div>";
  };

  screens.academy = () => {
    const done = get("acDone", {});
    let h = header("🎓 Skill Academy", "#1B263B") + `<div class="body"><p class="muted">Each skill has five levels: ${D.levelNames.join(", ")}. Check off a lesson once you've done its drill.</p>`;
    h += D.tracks.map((t) => {
      const n = t.levels.reduce((a, l) => a + l.lessons.length, 0);
      const d = Object.keys(done).filter((k) => k.startsWith(t.id + ":")).length;
      return `<button class="row" data-go="#/track/${t.id}"><span class="em">${t.emoji}</span><div style="flex:1"><b>${esc(t.name)}</b><small>${esc(t.blurb)}</small><div class="bar" style="margin-top:6px;height:8px"><i style="width:${(d * 100) / n}%;background:${hex(t.color)}"></i></div></div></button>`;
    }).join("");
    return h + "</div>";
  };

  screens.track = (id) => {
    const t = D.tracks.find((x) => x.id === id); if (!t) return screens.academy();
    const color = hex(t.color); const done = get("acDone", {});
    let h = header(t.emoji + " " + t.name, color) + `<div class="body"><p class="muted" style="margin:0">${esc(t.blurb)}</p>`;
    t.levels.forEach((lv, li) => {
      h += `<div class="h2"><span class="pill" style="background:${LEVEL_COLORS[D.levelNames[li]]};font-size:14px">${D.levelNames[li]}</span> ${esc(lv.goal)}</div>`;
      lv.lessons.forEach((l, k) => {
        const key = t.id + ":" + li + ":" + k;
        h += `<details class="card"><summary style="cursor:pointer;font-weight:700">${done[key] ? "✅ " : ""}${esc(l.title)}</summary>
          <p>${esc(l.idea)}</p><ol>${l.steps.map((s) => "<li>" + esc(s) + "</li>").join("")}</ol>
          <p><b style="color:${color}">Example:</b> ${esc(l.example)}</p><p><b>Watch out:</b> ${esc(l.trap)}</p>
          <p style="background:${tint(color, 0.12)};padding:10px;border-radius:10px"><b>Drill:</b> ${esc(l.drill)}</p><p class="muted">— ${esc(l.source)}</p>
          <button class="btn ${done[key] ? "ghost" : ""}" style="${done[key] ? "" : "background:" + color}" data-acdone="${key}">${done[key] ? "Mark not done" : "I did the drill ✓"}</button></details>`;
      });
    });
    return h + "</div>";
  };

  // ---------------------------------------------------------------- principles (Art of the Sale, Encouraging, Hormozi)
  const SETS = {
    art: { title: "🧠 Art of the Sale", color: C.art, list: () => D.principles, intro: "How to help people make a good decision in the moment, honestly. Each lesson has lines to say at the kitchen table.", rule: "The rule behind all of it: help them decide what's truly best for them. Pressure might win today, but trust wins the referrals." },
    enc: { title: "🌱 Encouraging Others", color: C.enc, list: () => D.encouragePrinciples, intro: "How to help the people around you (kids, spouse, friends, crew, reps) believe in themselves and trust their own judgment.", rule: "The rule behind all of it: be specific, be sincere, and let them own the win." },
    hz: { title: "🔥 Hormozi Sales Playbook", color: C.hz, list: () => D.hormoziPrinciples, intro: "Alex Hormozi's free sales teaching, in plain words, applied to in-home estimates.", rule: "" },
  };
  const setOf = (p) => (D.encouragePrinciples.includes(p) ? "enc" : D.hormoziPrinciples.includes(p) ? "hz" : "art");

  screens.principles = (k) => {
    const s = SETS[k] || SETS.art;
    let h = header(s.title, s.color) + `<div class="body"><p class="muted" style="margin:0">${esc(s.intro)}</p>${s.rule ? `<p style="margin:0;font-weight:700;font-size:14px">${esc(s.rule)}</p>` : ""}`;
    if (k === "art") h += card("📋 Before the appointment", D.preCall.map(([kind, items]) => `<p><b>${esc(kind)}</b></p>${ul(items)}`).join(""), tint(C.art, 0.1), C.art);
    if (k === "hz") {
      h += card("📋 CLOSER checklist", D.closerCard.map(([l, t]) => `<p><b style="color:${C.hz}">${esc(l)}</b>  ${esc(t)}</p>`).join(""), tint(C.hz, 0.1));
      h += card("🧅 The objection onion", D.onionCard.map(([l, t]) => `<p><b>${esc(l)}</b>: ${esc(t)}</p>`).join(""), tint(C.hz, 0.1));
    }
    h += s.list().map((p) => `<button class="row" data-go="#/principle/${p.id}"><span class="em">${p.emoji}</span><div><b>${esc(p.name)}</b><small>${esc(p.source)}</small></div></button>`).join("");
    return h + "</div>";
  };

  screens.principle = (id) => {
    const p = allPrinciples().find((x) => x.id === id); if (!p) return screens.home();
    const k = setOf(p); const tc = SETS[k].color;
    let h = header(p.emoji + " " + p.name, tc) + `<div class="body"><p class="muted" style="margin:0">${esc(p.source)}</p>`;
    h += card("The idea", `<p style="font-size:17px">${esc(p.idea)}</p>`, "", tc);
    h += card(k === "art" ? "Why it works at the kitchen table" : "Why it works", `<p>${esc(p.why)}</p>`, "", tc);
    h += card("💬 Say it like this", ul(p.say), tint(tc, 0.1), tc);
    h += card("Keep it honest", `<p>${esc(p.avoid)}</p>`, "#FFF0C2");
    const persona = p.practice && D.personas.find((x) => x.id === p.practice);
    if (persona) h += `<button class="btn" style="background:${tc}" data-go="#/roleplay/${persona.id}">🎭 Practice this: ${esc(persona.name)}</button>`;
    return h + "</div>";
  };

  screens.roleplays = () => {
    let h = header("🎭 Roleplay scenarios", "#F4B400") + `<div class="body"><p class="muted">Grab a friend, spouse or coworker. They play the other person, you practice. Then swap. (The Android app can play the other side with AI; that part isn't in the web version.)</p>`;
    h += D.personas.map((p) => `<button class="row" data-go="#/roleplay/${p.id}"><span class="em">${p.emoji}</span><div><b>${esc(p.name)}</b><small>${esc(p.setup)}</small></div></button>`).join("");
    return h + "</div>";
  };

  screens.roleplay = (id) => {
    const p = D.personas.find((x) => x.id === id); if (!p) return screens.roleplays();
    const related = allPrinciples().filter((x) => x.practice === id);
    let h = header(p.emoji + " " + p.name, "#F4B400") + `<div class="body">`;
    h += card("The setup", `<p style="font-size:17px">${esc(p.setup)}</p>`);
    h += card("How to run it", ul(["Your partner plays the other person. Tell them the setup above.", "Go for 3 to 5 minutes. Don't stop to fix things, just keep going.", "Afterward, ask them: what's one thing I did well, and one thing to try?", "Swap roles once. Hearing it from the other side teaches a lot."]));
    if (related.length) h += card("Lessons this practices", related.map((r) => `<p><a href="#/principle/${r.id}">${r.emoji} ${esc(r.name)}</a></p>`).join(""));
    h += `<button class="btn" style="background:${C.ink}" data-go="#/talk/${p.id.startsWith("enc") || ["party", "shy", "tough"].includes(p.id) ? "social" : "sales"}">🎙️ Practice out loud by myself instead</button>`;
    return h + "</div>";
  };

  // ---------------------------------------------------------------- weekly focus
  screens.focus = () => {
    const fw = focusWeek();
    const done = get("focusDone." + fw.title, []);
    let h = header("🎯 This week's focus", C.focus) + `<div class="body"><h1 style="margin:0;font-size:26px">${esc(fw.title)}</h1><p style="margin:0">${esc(fw.why)} <span class="muted">— ${esc(fw.source)}</span></p>`;
    h += `<p class="muted">One small challenge a day. Tap one when you've done it.</p>`;
    h += fw.challenges.map((c, i) => `<button class="opt ${done.includes(i) ? "on" : ""}" style="--tc:${C.focus}" data-focus="${i}">${done.includes(i) ? "✅" : "⬜"} Day ${i + 1}: ${esc(c)}</button>`).join("");
    h += `<div class="h2">Coming up</div>` + D.focusWeeks.filter((w) => w !== fw).map((w) => `<p class="muted" style="margin:2px 0">• ${esc(w.title)}</p>`).join("");
    return h + "</div>";
  };

  // ---------------------------------------------------------------- styles (My style + Parents & Kids)
  function quizHtml(qs, picks, color, btnLabel, attr) {
    const answered = picks.filter((p) => p >= 0).length;
    return qs.map((q, qi) => `<div class="card"><b>${qi + 1}. ${esc(q.q)}</b>${q.answers.map((a, ai) => `<button class="opt ${picks[qi] === ai ? "on" : ""}" style="--tc:${color}" data-pick="${qi}:${ai}">${esc(a)}</button>`).join("")}</div>`).join("") +
      `<button class="btn" style="background:${color}" ${answered < 6 ? "disabled" : ""} ${attr}>${esc(btnLabel)} (${answered} of ${qs.length})</button>`;
  }
  let picks = [];

  screens.mystyle = () => {
    const mine = kidType(get("myStyle", null));
    const ad = mine && D.adultStyles.find((a) => a.id === mine.id);
    let h = header("🪞 My style", C.style) + `<div class="body">`;
    if (mine && ad) {
      h += card(`You're a ${mine.emoji} ${mine.name}`, `<p><b>${esc(ad.blurb)}</b></p><p><b>How people should talk to you:</b> ${esc(ad.talkTo)}</p><p><b>Blind spot:</b> ${esc(ad.blindSpot)}</p>`, tint(hex(mine.color), 0.13));
      h += `<div class="h2">The four styles</div>` + D.adultStyles.map((a) => { const t = kidType(a.id); return card(t.emoji + " " + t.name, `<p>${esc(a.blurb)}</p><p class="muted">Talk to them: ${esc(a.talkTo)}</p>`); }).join("");
      h += `<button class="btn ghost" data-restyle>Retake the quiz</button>`;
      return h + "</div>";
    }
    if (picks.length !== D.adultQuiz.length) picks = D.adultQuiz.map(() => -1);
    h += `<p class="muted">Eight quick questions. Pick the answer that sounds most like you most of the time. Coaching tips will fit your style.</p>`;
    return h + quizHtml(D.adultQuiz, picks, C.style, "See my style", "data-stylequiz") + "</div>";
  };

  screens.family = () => {
    const kids = get("kids", []);
    let h = header("👨‍👩‍👧 Parents & Kids", C.family) + `<div class="body"><p class="muted" style="margin:0">Four everyday styles. Not a diagnosis: most kids are a mix, and styles shift with age, mood and sleep.</p>`;
    h += `<div class="h2">My kids</div>`;
    kids.forEach((k, i) => { const t = kidType(k.type); h += `<button class="row" data-go="#/kid/${i}"><span class="em">${t ? t.emoji : "🙂"}</span><div><b>${esc(k.name)}</b><small>${t ? t.name : "Style not picked yet"}</small></div></button>`; });
    h += `<div class="card"><h3>Add a child</h3><input type="text" id="kname" placeholder="First name"><button class="btn" style="background:${C.family};margin-top:8px" data-addkid>Add</button><p class="muted">Names stay on this phone only.</p></div>`;
    h += `<div class="h2">The four styles</div>` + D.kidTypes.map((t) => `<button class="row" data-go="#/kidtype/${t.id}"><span class="em">${t.emoji}</span><div><b>${esc(t.name)}</b><small>${esc(t.short)}</small></div></button>`).join("");
    h += `<div class="h2">Everyday situations</div>` + D.kidTopics.map((t) => `<button class="row" data-go="#/kidtopic/${t.id}"><span class="em">${t.emoji}</span><div><b>${esc(t.title)}</b></div></button>`).join("");
    h += card("Respect lines to teach your kids", ul(D.kidRespectLines), tint(C.family, 0.1), C.family);
    return h + "</div>";
  };

  screens.kid = (i) => {
    const kids = get("kids", []); const k = kids[Number(i)]; if (!k) return screens.family();
    const t = kidType(k.type); const myS = get("myStyle", null);
    let h = header(k.name, C.family) + `<div class="body"><b>Which style fits ${esc(k.name)} best?</b>`;
    h += `<div class="chips" style="--tc:${C.family}">${D.kidTypes.map((x) => `<button class="chip ${k.type === x.id ? "on" : ""}" data-kidtype="${i}:${x.id}">${x.emoji} ${esc(x.name)}</button>`).join("")}</div>`;
    if (t) {
      h += card(`Quick prep for talking with ${k.name}`, t.lines.map((l) => `<p>💬 ${esc(l)}</p>`).join("") + `<p>🚫 Avoid: ${esc(t.avoid[0])}</p>` +
        (myS ? `<p>You (${esc(kidType(myS).name)}) with ${esc(k.name)}: ${esc(t.parentTips[myS])}</p>` : `<p class="muted">Take the My style quiz (Social tab) to see how your style fits with ${esc(k.name)}'s.</p>`), tint(hex(t.color), 0.12));
      h += `<button class="btn ghost" data-go="#/kidtype/${t.id}">Open the full ${esc(t.name)} guide</button>`;
    }
    if (picks.length !== D.kidQuiz.length) picks = D.kidQuiz.map(() => -1);
    const quiz = `<p class="muted" style="margin:0">Answer with what ${esc(k.name)} usually does.</p>` + quizHtml(D.kidQuiz, picks, C.family, "See result", `data-kidquiz="${i}"`);
    h += `<details class="card" ${t && picks.every((x) => x < 0) ? "" : "open"}><summary style="cursor:pointer;font-weight:700">Not sure? Take the 1-minute style quiz</summary>${quiz}</details>`;
    h += `<button class="btn ghost" data-delkid="${i}">Remove ${esc(k.name)}</button>`;
    return h + "</div>";
  };

  screens.kidtype = (id) => {
    const t = kidType(id); if (!t) return screens.family();
    const color = hex(t.color); const myS = get("myStyle", null);
    let h = header(t.emoji + " " + t.name, color) + `<div class="body"><p style="margin:0;font-size:17px">${esc(t.short)}</p>`;
    h += card("Signs", ul(t.signs)) + card("What they need most", `<p>${esc(t.needs)}</p>`, tint(color, 0.12), color);
    h += card("⚡ Motivate", ul(t.motivate)) + card("🌟 Encourage", ul(t.encourage)) + card("🧹 Chores", ul(t.chores));
    h += card("🤝 Showing them respect", ul(t.respectToThem)) + card("🤝 Teaching them respect", ul(t.respectFromThem));
    h += card("🌧️ When they're upset", ul(t.upset)) + card("🚫 Avoid", ul(t.avoid)) + card("💬 Things to say", ul(t.lines), tint(color, 0.12));
    h += card("Your style with a " + t.name, D.kidTypes.map((p) => `<p${p.id === myS ? ' style="font-weight:700"' : ""}>${p.emoji} ${esc(p.name)}: ${esc(t.parentTips[p.id])}</p>`).join(""));
    return h + "</div>";
  };

  screens.kidtopic = (id) => {
    const tp = D.kidTopics.find((x) => x.id === id); if (!tp) return screens.family();
    const field = { motivate: "motivate", encourage: "encourage", chores: "chores", respect: "respectToThem", upset: "upset", repair: "lines" }[id];
    let h = header(tp.emoji + " " + tp.title, C.family) + `<div class="body">`;
    h += card("For every kid", `<ol>${tp.steps.map((s) => "<li>" + esc(s) + "</li>").join("")}</ol>`, "", C.family);
    h += `<div class="h2">By style</div>` + D.kidTypes.map((t) => card(t.emoji + " " + t.name, ul(t[field] || []), tint(hex(t.color), 0.1))).join("");
    return h + "</div>";
  };

  screens.about = () => {
    let h = header("About", C.ink) + `<div class="body">`;
    h += card("📲 Add it to your home screen", `<ol><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (square with an arrow).</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol><p class="muted">On Android Chrome: menu ⋮ → Add to Home screen.</p>`);
    h += card("🔒 Your privacy", `<p>Your scores, notes, topics and kids' names are saved only in this browser on this phone. Nothing is uploaded. Practice out loud uses your phone's built-in speech recognition only while you're on that screen, and the words aren't saved.</p>`);
    h += card("What's in the full Android app", `<p>Pocket Record (records with the screen off), sales and business meeting recaps, AI roleplay, tone check, and AI summaries are only in the Android app.</p>`);
    h += card("Feedback", `<p>Testing this for Drew? Tell him what was confusing, what you'd use, and what's missing.</p>`);
    h += `<button class="btn ghost" data-reset>Erase my data on this phone</button>`;
    return h + `<p class="muted" style="text-align:center">Social Coach web · v1</p></div>`;
  };

  // ---------------------------------------------------------------- router
  function render() {
    stopTalk();
    const parts = (location.hash.replace(/^#\/?/, "") || "home").split("/").map(decodeURIComponent);
    const fn = screens[parts[0]] || screens.home;
    app.innerHTML = fn(...parts.slice(1));
    if (parts[0] === "home") document.body.style.setProperty("--tc", "");
  }
  window.addEventListener("hashchange", () => { picks = []; render(); window.scrollTo(0, 0); });

  app.addEventListener("input", (e) => {
    const s = e.target.dataset.slider;
    if (s != null) document.getElementById("v" + s).textContent = e.target.value;
  });

  app.addEventListener("click", (e) => {
    const el = e.target.closest("button, a"); if (!el) return;
    const d = el.dataset;
    if (d.back != null) { if (history.length > 1) history.back(); else go("#/"); return; }
    if (d.go) { if (d.replace != null) location.replace(d.go); else go(d.go); return; }
    if (d.tab != null) { put("tab", Number(d.tab)); render(); return; }
    if (d.hideinstall != null) { put("hideInstall", true); render(); return; }
    if (d.addtopic) {
      const title = document.getElementById("ct").value.trim(); if (!title) return;
      const pts = document.getElementById("cp").value.split("\n").map((x) => x.trim()).filter(Boolean);
      const list = get("custom." + d.addtopic, []); list.push({ title, points: pts, questions: [] }); put("custom." + d.addtopic, list); render(); return;
    }
    if (d.deltopic) {
      const [cid, k] = d.deltopic.split("/"); const list = get("custom." + cid, []); list.splice(Number(k), 1); put("custom." + cid, list); history.back(); return;
    }
    if (d.savescore) {
      const scores = Array.from(app.querySelectorAll("[data-slider]")).map((x) => Number(x.value));
      const entry = { cat: d.savescore, time: Date.now(), scores, note: document.getElementById("note").value.trim() };
      const all = get("scores", []); all.push(entry); put("scores", all); sessionStorage.removeItem("sc.talkNote");
      location.replace("#/card/" + entry.time); return;
    }
    if (d.delscore) { put("scores", get("scores", []).filter((x) => String(x.time) !== d.delscore)); history.back(); return; }
    if (d.nextprompt) { const k = "sc.prompt." + d.nextprompt; sessionStorage.setItem(k, String(Number(sessionStorage.getItem(k) || 0) + 1)); render(); return; }
    if (d.talk) { if (d.stop) finishTalk(); else startTalk(d.talk); return; }
    if (d.acdone) { const done = get("acDone", {}); if (done[d.acdone]) delete done[d.acdone]; else done[d.acdone] = 1; put("acDone", done); render(); return; }
    if (d.focus != null) {
      const fw = focusWeek(); const key = "focusDone." + fw.title; let done = get(key, []); const i = Number(d.focus);
      done = done.includes(i) ? done.filter((x) => x !== i) : done.concat(i); put(key, done); render(); return;
    }
    if (d.pick) { const [q, a] = d.pick.split(":").map(Number); picks[q] = a; const y = window.scrollY; render(); window.scrollTo(0, y); return; }
    if (d.stylequiz != null) { put("myStyle", D.kidTypes[quizResult(picks)].id); picks = []; render(); window.scrollTo(0, 0); return; }
    if (d.restyle != null) { put("myStyle", null); picks = []; render(); return; }
    if (d.addkid != null) { const n = document.getElementById("kname").value.trim(); if (!n) return; const kids = get("kids", []); kids.push({ name: n, type: null }); put("kids", kids); go("#/kid/" + (kids.length - 1)); return; }
    if (d.kidtype) { const [i, t] = d.kidtype.split(":"); const kids = get("kids", []); kids[Number(i)].type = t; put("kids", kids); render(); return; }
    if (d.kidquiz != null) { const kids = get("kids", []); kids[Number(d.kidquiz)].type = D.kidTypes[quizResult(picks)].id; put("kids", kids); picks = []; render(); window.scrollTo(0, 0); return; }
    if (d.delkid != null) { const kids = get("kids", []); kids.splice(Number(d.delkid), 1); put("kids", kids); history.back(); return; }
    if (d.reset != null && !d.armed) { el.dataset.armed = "1"; el.textContent = "Tap again to erase everything"; return; }
    if (d.reset != null) { Object.keys(localStorage).filter((k) => k.startsWith("sc.")).forEach((k) => localStorage.removeItem(k)); go("#/"); render(); return; }
  });

  render();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
