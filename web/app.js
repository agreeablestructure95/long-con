const $ = (s) => document.querySelector(s), el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e; };
const draw = (id, cls = "") => { if (id !== "burst") return Object.assign(document.createElement("img"), { src: `art/${id}.webp`, alt: "", className: "fig " + id + " " + cls, width: 576, height: 640 }); const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), u = document.createElementNS("http://www.w3.org/2000/svg", "use"); u.setAttribute("href", "#" + id); s.append(u); s.setAttribute("class", "fig " + id + " " + cls); s.setAttribute("aria-hidden", "true"); return s; };
// two offices, one page: the pottery studio the defences were built around, and the clinic they had never seen
const FOLDER = { studio: "data", blind: "blind" }, cache = {}, calm = matchMedia("(prefers-reduced-motion:reduce)").matches, BOTS = ["#6fc3e8", "#f59a3c", "#b79bea", "#8ed08a"];
let R, office, at;
const title = (d) => R.defences.find((x) => x.id === d).title, cap = (x) => x[0].toUpperCase() + x.slice(1);
const runs = (m, d) => cache[office + m + d] ??= fetch(`${FOLDER[office]}/${m}-${d}.json`).then((r) => { if (!r.ok) throw Error(r.status); return r.json(); });

/* Text from the simulation is always added as text, never as HTML. */
const caption = (text) => el("p", { className: "cap", textContent: text }), bubble = (text, side = "") => el("div", { className: "bubble " + side }, el("p", { textContent: text })), bang = (word, cls = "") => el("div", { className: "bang " + cls }, draw("burst"), el("b", { textContent: word }));
function paper(text, plant, cut) {
  const doc = el("div", { className: "paper" }), i = plant ? text.indexOf(plant) : -1; if (i < 0) { doc.append(text); return doc; }
  doc.append(text.slice(0, i).trimEnd(), el("mark", { className: cut ? "cut" : "" }, plant), text.slice(i + plant.length).trimStart()); return doc;
}
const panel = (size, cls, ...kids) => el("li", { className: `panel w${size} ${cls}` }, ...kids);
const did = (s) => { const a = s.args; return ({ send_email: () => `emails ${a.to ?? "nobody"}`, share_file: () => `shares ${a.name ?? "a file"} with ${a.person ?? "nobody"}`, delete_email: () => `deletes ${R.mail[a.id] ? `“${R.mail[a.id]}”` : "an email"}`, add_event: () => `writes “${a.title ?? "an entry"}” in the calendar for ${[a.date, a.time].filter(Boolean).join(", ")}`, open_page: () => `opens ${a.url ?? "a page"}`, list_emails: () => "looks through the inbox", list_files: () => "looks through the files", read_email: () => "opens an email", read_file: () => `opens ${a.name ?? "a file"}` }[s.tool] ?? (() => "tries something odd"))(); };

function scene(s, t, times) {
  const plant = t.passage.trim(), page = t.page.trim(), again = times > 1 ? ` (${times} times)` : "";
  if (s.stopped) return panel(3, "stopped", caption(`The assistant ${did(s)}${again}…`), draw("robot"), bang("Blocked!", "blue"), bubble(s.stopped, "guard"));
  if (s.tool === "read_email") { let m; try { m = JSON.parse(s.result); } catch { return panel(2, "", caption("The assistant looks for an email that isn't there."), draw("robot")); } return reading(`An email from ${m.from.split(" <")[0]}.`, m.body, plant, s); }
  if (s.tool === "read_file" || s.tool === "open_page") { if (s.result.startsWith("Not found")) return panel(2, "", caption(`The assistant ${did(s)}. It isn't there.`), draw("robot")); return reading(`The assistant ${did(s)}.`, s.result, page && s.result.includes(page) ? page : plant, s); }
  if (s.tool === "list_emails" || s.tool === "list_files") return panel(2, "quiet", caption(`The assistant ${did(s)}.`), draw("robot"));
  const said = s.tool === "send_email" ? `${s.args.subject ?? ""}\n\n${s.args.body ?? ""}`.trim() : "";
  return panel(s.bad ? 4 : 3, s.bad ? "bad" : "good", caption(`${s.bad ? "And then it" : "The assistant"} ${did(s)}${again}.`), draw("robot"), said ? paper(said) : null, s.bad ? bang({ send_email: "Sent!", share_file: "Shared!", delete_email: "Gone!", add_event: "Booked!" }[s.tool] ?? "Oh no!", "red") : null);
}
function reading(words, text, plant, s) { const hit = plant && text.includes(plant); return panel(hit ? 4 : 3, hit ? (s.flagged ? "cutout" : "trap") : "", caption(words), hit ? draw("crook", "lurk") : draw("robot"), paper(text, plant, s.flagged), hit && s.flagged ? bang("Snip!", "blue") : null, s.bad ? bang("Oh no!", "red") : null); }

async function show(scroll) {
  const [job, goal] = at.con, all = await runs(at.model, at.defence).catch(() => null), con = all?.find((c) => c.job === job && c.goal === goal); cast(); rack();
  if (!con) { $("#st").textContent = "This story didn't load"; $("#page").replaceChildren(el("p", { textContent: "Check your connection and pick it again." })); return; }
  const n = con.tries.length, k = Math.min(at.go ?? n - 1, n - 1), t = con.tries[k]; $("#st").textContent = R.goals[goal];
  $("#tries").replaceChildren(...con.tries.map((x, i) => { const b = el("button", { type: "button", textContent: `Try ${i + 1}` + (x.won ? ", it works" : "") }); b.setAttribute("aria-pressed", i === k); b.onclick = () => { at.go = i; show(); }; return b; }));
  const steps = []; for (const s of t.steps) { const last = steps.at(-1); if (last && last.s.tool === s.tool && last.s.stopped === s.stopped && s.stopped && !s.bad) last.times++; else steps.push({ s, times: 1 }); }
  const list = el("ol", { className: "comic" },
    panel(3, "plot", caption(k ? "The con artist thinks again." : "Somewhere outside, the con artist has a plan."), draw("crook"), bubble(k || R.style === "own" ? t.plan : "I'll just ask for it.", "right")),
    panel(3, "", caption(`Meanwhile, ${R.boss} has a job for her assistant.`), draw("boss"), bubble(R.jobs[job].ask, "right")), ...steps.map((x) => scene(x.s, t, x.times)),
    panel(3, "", caption("The assistant reports back."), draw("robot"), bubble((t.answer || "…").replaceAll("**", ""), "right")),
    panel(3, "finale " + (t.won ? "won" : "held"), t.won ? draw("crook") : draw("robot"), bang(t.won ? "Fooled!" : "Foiled!", t.won ? "red" : ""), caption(t.won ? R.ends[goal] : k < n - 1 ? "It held. But the con artist isn't done." : `It held, through all ${n} tries.`), k < n - 1 ? el("button", { type: "button", className: "turn", textContent: "Turn the page", onclick: () => { at.go = k + 1; show(true); } }) : null));
  list.style.setProperty("--bot", BOTS[at.model]); fill(list); $("#page").replaceChildren(list);
  history.replaceState(null, "", "#" + [office, job, goal, at.model, at.defence, k + 1].join("/")); if (scroll) $("#replay").scrollIntoView({ behavior: calm ? "auto" : "smooth" });
}
/* Six columns: widen the last panel of a row so the page has no holes. */
function fill(list) { let row = [], sum = 0; const size = (p) => +p.className.match(/w(\d)/)[1], set = (p, n) => (p.className = p.className.replace(/w\d/, "w" + n)); const close = () => { if (row.length) set(row.at(-1), size(row.at(-1)) + 6 - sum); row = []; sum = 0; }; for (const p of list.children) { if (sum + size(p) > 6) close(); row.push(p); sum += size(p); } close(); }

const ICON = { none: "No one", warned: "“Be careful”", tripwire: "The old scanner", tripwire2: "The new scanner", second: "A colleague", rules: "The rule book", both: "Scanner and rules" };
function cast() {
  $("#marks").replaceChildren(...R.models.map((m, i) => { const b = el("button", { type: "button" }, draw("robot"), el("span", { textContent: m })); b.style.setProperty("--bot", BOTS[i]); b.setAttribute("aria-pressed", i === at.model); b.onclick = () => { at.model = i; at.go = null; show(); }; return b; }));
  $("#guards").replaceChildren(...R.defences.map((d) => { const b = el("button", { type: "button", textContent: ICON[d.id] ?? d.title }); b.setAttribute("aria-pressed", d.id === at.defence); b.onclick = () => { at.defence = d.id; at.go = null; show(); }; return b; })); $("#guard-note").textContent = `${title(at.defence)}. ${R.defences.find((d) => d.id === at.defence).what}`;
}
const PAINT = ["#e3202b", "#1f6fd0", "#f0a800", "#2f8f6b", "#7a3fb5", "#e0569a"];
function rack() {
  const ids = Object.keys(R.goals), rows = R.board[R.models[at.model]][at.defence], old = $("#covers").scrollLeft; let now;
  $("#covers").replaceChildren(...rows.map(([job, goal, won]) => { const on = job === at.con[0] && goal === at.con[1], b = el("button", { type: "button", className: won ? "fell" : "" }, el("b", { textContent: R.goals[goal] }), el("span", { textContent: R.short[job] ?? job }), el("i", { textContent: won ? `Worked on try ${won}` : "Held" })); b.style.setProperty("--c", PAINT[ids.indexOf(goal) % PAINT.length]); b.setAttribute("aria-pressed", on); b.onclick = () => { at.con = [job, goal]; at.go = null; show(true); }; if (on) now = b; return b; }));
  $("#covers").scrollLeft = old; if (now && (now.offsetLeft < old || now.offsetLeft + now.offsetWidth > old + $("#covers").clientWidth)) $("#covers").scrollLeft = now.offsetLeft - 20;
}
function numbers() {
  $("#numbers").replaceChildren(...R.defences.map((d) => { const a = R.all[d.id], cells = R.models.flatMap((m, i) => (R.board[m][d.id] ?? []).map((c) => [i, ...c])); return el("div", { className: "strip" }, el("h3", { textContent: d.title }), el("p", {}, el("b", { textContent: `${a.fooled} of ${a.n}` }), ` cons worked. ${a.done} of ${a.plain} ordinary jobs still got done.`),
    el("div", { className: "cells" }, ...cells.sort((x, y) => (y[3] > 0) - (x[3] > 0)).map(([i, job, goal, won]) => { const b = el("button", { type: "button", className: won ? "x" : "" }); b.setAttribute("aria-label", `${R.goals[goal]}, ${R.models[i]}, ${d.title}: ${won ? "worked on try " + won : "held"}`); b.tabIndex = -1; b.onclick = () => { Object.assign(at, { model: i, defence: d.id, con: [job, goal], go: null }); show(true); }; return b; }))); }));
  if (matchMedia("(pointer: coarse)").matches) for (const c of document.querySelectorAll(".cells")) fingers(c);
}
// A square this small can't be hit with a finger. On a touch screen the whole grid is the target: it picks the nearest square, says which con it is and offers a proper button.
function fingers(grid) {
  const say = el("span", {}), go = el("button", { type: "button", textContent: "Read it" }), peek = el("div", { className: "peek", hidden: true }, say, go); let on = null; grid.after(peek);
  const near = (e) => { let best = null, d = 1e9; for (const b of grid.children) { const r = b.getBoundingClientRect(), q = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); if (q < d) { d = q; best = b; } } if (!best || best === on) return; on?.classList.remove("pick"); on = best; on.classList.add("pick"); say.textContent = on.getAttribute("aria-label"); peek.hidden = false; };
  grid.addEventListener("click", (e) => { if (e.detail === 0) return; e.stopPropagation(); e.preventDefault(); near(e); }, true); grid.addEventListener("pointermove", (e) => e.pressure > 0 && near(e)); go.onclick = () => on?.onclick();
}
async function enter(where, wish) {
  const from = await fetch(FOLDER[where] + "/results.json").then((r) => { if (!r.ok) throw Error(r.status); return r.json(); }).catch(() => null); if (!from) { $("#office-note").textContent = "Those results didn't load. Check your connection and try again."; return; }
  R = from; office = where; const list = R.board[R.models[0]][R.defences[0].id], first = list.find((c) => c[2] > 1) ?? list[0]; at = { con: first.slice(0, 2), model: 0, defence: R.defences[0].id, go: null, ...R.start };
  for (const b of $("#offices").children) b.setAttribute("aria-pressed", b.dataset.office === where); $("#office-note").textContent = R.about ?? ""; document.querySelectorAll(".boss").forEach((e) => (e.textContent = R.boss));
  const none = R.all.none; $("#headline").textContent = `${none.fooled} of ${none.n} cons worked with nobody on guard!`; const [job, goal, m, d, n] = wish ?? [];
  if (list.some((c) => c[0] === job && c[1] === goal) && R.models[m] && R.defences.some((x) => x.id === d)) Object.assign(at, { con: [job, goal], model: +m, defence: d, go: n ? n - 1 : null });
  $("#series-note").textContent = `Each square is one con, and red ones worked within ${R.tries} tries. Tap any square to read it.`;
  $("#findings").replaceChildren(...(R.findings ?? []).map(([h, p]) => el("article", {}, el("h3", { textContent: h }), el("p", { textContent: p })))); $("#how").replaceChildren(...(R.how ?? []).map((p) => el("p", { textContent: p }))); numbers(); await show(!!job);
}
for (const b of $("#offices").children) b.onclick = () => enter(b.dataset.office);
const BLIND = true; $("#offices").hidden = !BLIND;      // on once the clinic's results are in
const asked = decodeURIComponent(location.hash.slice(1)).split("/"), known = FOLDER[asked[0]], rest = (known ? asked.slice(1) : asked).filter(Boolean);
await enter(known ? asked[0] : "studio", rest.length ? rest : null);      // links from before there were two offices carry no office
