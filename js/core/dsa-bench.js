// DSA Trace Lab - Native interactive C++ visualizer & step-by-step tracer
// Integrated into Learn 3D Math platform.
window.L3D = window.L3D || {};

(function () {
  "use strict";

  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const store = {
    get(k, d) {
      try {
        const v = localStorage.getItem("dtl:" + k);
        return v == null ? d : JSON.parse(v);
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem("dtl:" + k, JSON.stringify(v));
      } catch (e) {}
    },
  };

  // C++ highlighting (same rules as DSA Trace Lab)
  const KW = new Set(
    "auto bool break case catch char class const constexpr continue default delete do double else enum false float for if inline int long namespace new nullptr operator private protected public return short signed sizeof static struct switch template this throw true try typedef typename unsigned using void while".split(
      " "
    )
  );
  const TY = new Set(
    "std string vector array map unordered_map set unordered_set multiset deque stack queue priority_queue pair size_t cout cin endl greater less".split(
      " "
    )
  );
  const TOK = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(^[ \t]*#[^\n]*)|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|(\b(?:0[xX][0-9a-fA-F']+|\d[\d']*(?:\.\d+)?(?:[eE][+-]?\d+)?)[uUlLfF]*\b)|([A-Za-z_]\w*)|([\s\S])/gm;

  function hl(src) {
    let out = "";
    src.replace(TOK, (m, c, p, s, n, w, o, i) => {
      if (c) out += '<span class="c">' + esc(c) + "</span>";
      else if (p) out += '<span class="p">' + esc(p) + "</span>";
      else if (s) out += '<span class="s">' + esc(s) + "</span>";
      else if (n) out += '<span class="n">' + n + "</span>";
      else if (w) {
        if (KW.has(w)) out += '<span class="k">' + w + "</span>";
        else if (TY.has(w)) out += '<span class="ty">' + w + "</span>";
        else if (/^\s*\(/.test(src.slice(i + w.length, i + w.length + 3))) out += '<span class="f">' + w + "</span>";
        else out += w;
      } else out += esc(o);
      return m;
    });
    return out;
  }

  const LEVELS = ["easy", "intermediate", "advanced", "hard"];
  const LEVEL_NAME = { easy: "Easy", intermediate: "Intermediate", advanced: "Advanced", hard: "Hard" };
  const BLANK = {
    group: "Your code",
    id: "blank",
    title: "Your own program",
    concept:
      "Write any C++ that uses the supported features, then press <b>Visualize</b>. Name an array index <b>i</b>, <b>lo</b> or <b>mid</b> and it gets a marker under the array.",
    code:
      "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> a = {4, 2, 7};\n    \n}\n",
  };

  let orderCache = null;
  function getOrder() {
    if (orderCache) return orderCache;
    if (typeof EXAMPLES === "undefined") return [];
    EXAMPLES.forEach((e) => {
      if (!e.level) e.level = "intermediate";
    });
    const topics = [...new Set(EXAMPLES.map((e) => e.group))];
    orderCache = LEVELS.flatMap((lv) =>
      EXAMPLES.filter((e) => e.level === lv).sort((a, b) => topics.indexOf(a.group) - topics.indexOf(b.group))
    );
    return orderCache;
  }

  const LINE_H = 21;
  const PAD_T = 12;

  let trace = null;
  let idx = 0;
  let playTimer = null;
  let example = null;
  let hints = { rows: new Map(), cols: new Map() };
  let listOrder = null;
  let dirty = false;

  const done = new Set(store.get("done", []));

  function stopPlay() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    const icon = document.getElementById("dsaPlayIcon");
    const btn = document.getElementById("dsaPlayBtn");
    if (icon) icon.innerHTML = '<path d="M4 2l10 6-10 6z" fill="currentColor"/>';
    if (btn) btn.setAttribute("aria-label", "Play");
  }

  function paint() {
    const ta = document.getElementById("dsaSrc");
    const pre = document.getElementById("dsaHl");
    const nums = document.getElementById("dsaNums");
    const bands = document.getElementById("dsaBands");
    if (!ta || !pre || !nums || !bands) return;
    pre.innerHTML = hl(ta.value) + "\n";
    const n = ta.value.split("\n").length;
    if (nums.childElementCount !== n) {
      nums.innerHTML = Array.from({ length: n }, (_, i) => `<b>${i + 1}</b>`).join("");
    }
    pre.scrollTop = ta.scrollTop;
    pre.scrollLeft = ta.scrollLeft;
    nums.style.transform = `translateY(${-ta.scrollTop}px)`;
    bands.style.transform = `translateY(${-ta.scrollTop}px)`;
  }

  function markLines() {
    const nums = document.getElementById("dsaNums");
    const bands = document.getElementById("dsaBands");
    if (!nums || !bands) return;
    let h = "";
    nums.querySelectorAll("b").forEach((b) => (b.className = ""));
    if (trace && !dirty) {
      const s = trace.steps[idx];
      const prev = idx > 0 ? trace.steps[idx - 1] : null;
      if (prev && s && prev.line !== s.line && !s.error) {
        h += `<div class="band prev" style="top:${PAD_T + (prev.line - 1) * LINE_H}px"></div>`;
      }
      if (s) {
        h += `<div class="band ${s.error ? "bad" : "cur"}" style="top:${PAD_T + (s.line - 1) * LINE_H}px"></div>`;
        const b = nums.children[s.line - 1];
        if (b) b.className = s.error ? "bad" : "cur";
      }
    } else if (trace && trace.error && trace.error.kind === "syntax" && !dirty) {
      h += `<div class="band bad" style="top:${PAD_T + (trace.error.line - 1) * LINE_H}px"></div>`;
    }
    bands.innerHTML = h;
  }

  function scrollToLine(line) {
    const ta = document.getElementById("dsaSrc");
    if (!ta) return;
    const y = PAD_T + (line - 1) * LINE_H;
    if (y < ta.scrollTop + 20 || y > ta.scrollTop + ta.clientHeight - 40) {
      ta.scrollTop = Math.max(0, y - ta.clientHeight / 3);
    }
  }

  function setButtons() {
    const n = trace && trace.steps.length ? trace.steps.length - 1 : 0;
    const firstBtn = document.getElementById("dsaFirstBtn");
    const prevBtn = document.getElementById("dsaPrevBtn");
    const nextBtn = document.getElementById("dsaNextBtn");
    const lastBtn = document.getElementById("dsaLastBtn");
    const playBtn = document.getElementById("dsaPlayBtn");
    if (firstBtn) firstBtn.disabled = idx <= 0;
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx >= n;
    if (lastBtn) lastBtn.disabled = idx >= n;
    if (playBtn) playBtn.disabled = idx >= n && !playTimer;
  }

  function showStep() {
    const viz = document.getElementById("dsaViz");
    const ta = document.getElementById("dsaSrc");
    const scrub = document.getElementById("dsaScrub");
    const stepNo = document.getElementById("dsaStepNo");
    const nowline = document.getElementById("dsaNowline");
    const consoleEl = document.getElementById("dsaConsole");
    const barsBox = document.getElementById("dsaBarsBox");
    if (!viz || !ta || !trace) return;

    if (!trace.steps.length) {
      const e = trace.error;
      viz.innerHTML = `<div class="banner err"><b>Can't read this code · line ${e.line}</b>${esc(
        e.message
      )}</div><div class="banner info">Fix the line marked in red, then press <b>Visualize</b>.</div>`;
      if (stepNo) stepNo.textContent = "no steps";
      if (nowline) nowline.innerHTML = "";
      if (consoleEl) consoleEl.innerHTML = '<span class="dim">No output yet.</span>';
      markLines();
      scrollToLine(e.line);
      setButtons();
      return;
    }

    const s = trace.steps[idx];
    const prev = idx > 0 ? trace.steps[idx - 1] : null;
    const ctx = {
      hints,
      bars: barsBox ? barsBox.checked : false,
      listOrder,
      bits:
        !!(example && example.bits) ||
        (/<<|>>|&\s*\w|\^/.test(ta.value) && /mask|bit|flag/i.test(ta.value)),
    };
    let top = "";
    if (s.error) {
      top += `<div class="banner err"><b>${s.error.kind === "limit" ? "Stopped" : "Runtime error"} · line ${
        s.error.line
      }</b>${esc(s.error.msg)}</div>`;
    }
    const shown = s.note === "end" && prev && !prev.error ? Object.assign({}, prev, { out: s.out, note: "end" }) : s;
    viz.innerHTML =
      top + (typeof VZ !== "undefined" ? VZ.render(shown, s === shown ? prev : idx > 1 ? trace.steps[idx - 2] : null, ctx) : "");
    if (scrub) scrub.value = idx;
    if (stepNo) stepNo.textContent = `step ${idx} of ${trace.steps.length - 1}`;
    const codeLine = (ta.value.split("\n")[s.line - 1] || "").trim();
    const verb = s.error ? "Failed at" : s.note === "end" ? "Finished at" : "Next to run";
    if (nowline) {
      nowline.innerHTML = `<span class="lbl">${verb}</span><span>line ${s.line}</span><code>${esc(codeLine || "…")}</code>`;
    }
    const out = s.out;
    const prevOut = prev ? prev.out : "";
    if (consoleEl) {
      consoleEl.innerHTML = out
        ? out.startsWith(prevOut) && out.length > prevOut.length
          ? esc(prevOut) + '<span class="new">' + esc(out.slice(prevOut.length)) + "</span>"
          : esc(out)
        : '<span class="dim">Nothing printed yet.</span>';
      consoleEl.scrollTop = 1e6;
    }
    markLines();
    scrollToLine(s.line);
    setButtons();
  }

  function visualize() {
    stopPlay();
    const ta = document.getElementById("dsaSrc");
    const stdinEl = document.getElementById("dsaStdin");
    const dirtyEl = document.getElementById("dsaDirty");
    const scrub = document.getElementById("dsaScrub");
    if (!ta || !stdinEl || typeof traceProgram !== "function") return;
    dirty = false;
    if (dirtyEl) dirtyEl.hidden = true;
    trace = traceProgram(ta.value, stdinEl.value);
    hints = typeof VZ !== "undefined" ? VZ.collectHints(trace.prog) : { rows: new Map(), cols: new Map() };
    listOrder = trace.steps.length && typeof VZ !== "undefined" ? VZ.listOrder(trace.steps) : null;
    idx = trace.steps.length > 1 ? 1 : 0;
    if (scrub) scrub.max = Math.max(0, trace.steps.length - 1);
    showStep();
  }

  function go(i) {
    if (!trace || !trace.steps.length) return;
    idx = Math.max(0, Math.min(trace.steps.length - 1, i));
    showStep();
  }

  function play() {
    if (playTimer) {
      stopPlay();
      setButtons();
      return;
    }
    if (!trace || !trace.steps.length) return;
    if (idx >= trace.steps.length - 1) idx = 0;
    const icon = document.getElementById("dsaPlayIcon");
    const btn = document.getElementById("dsaPlayBtn");
    const speedSel = document.getElementById("dsaSpeedSel");
    if (icon) icon.innerHTML = '<path d="M4 2h3v12H4zM9 2h3v12H9z" fill="currentColor"/>';
    if (btn) btn.setAttribute("aria-label", "Pause");
    playTimer = setInterval(() => {
      if (idx >= trace.steps.length - 1) {
        stopPlay();
        setButtons();
        return;
      }
      go(idx + 1);
    }, speedSel ? +speedSel.value : 450);
  }

  L3D.dsaBench = {
    getExamples() {
      return getOrder();
    },
    getGroups() {
      const order = getOrder();
      const groups = [];
      const byName = new Map();
      order.forEach((ex) => {
        if (!byName.has(ex.group)) {
          const g = { name: ex.group, topics: [] };
          byName.set(ex.group, g);
          groups.push(g);
        }
        byName.get(ex.group).topics.push(ex);
      });
      groups.push({ name: "Playground", topics: [BLANK] });
      return groups;
    },
    getDone() {
      return done;
    },
    setDone(id, isDone) {
      isDone ? done.add(id) : done.delete(id);
      store.set("done", [...done]);
      if (typeof L3D.renderSidebar === "function") L3D.renderSidebar();
    },
    renderExample(exampleId, containerEl) {
      const order = getOrder();
      example = order.find((e) => e.id === exampleId) || (exampleId === "blank" ? BLANK : order[0]) || BLANK;
      document.title = `${example.title} · DSA Trace Lab · Learn 3D Math`;

      let wb = document.getElementById("dsaWorkbench");
      if (!wb || !wb.isConnected) {
        containerEl.innerHTML = `
          <div class="dsa-workbench mobile-code" id="dsaWorkbench">
            <div class="dsa-mobile-tabs" role="tablist" aria-label="DSA Lab view">
              <button type="button" class="on" id="dsaCodeViewBtn" role="tab" aria-selected="true">Code</button>
              <button type="button" id="dsaVizViewBtn" role="tab" aria-selected="false">Visualization</button>
            </div>
            <section class="left" aria-label="Code">
              <div class="concept" id="dsaConcept"></div>
              <div class="edhead">
                <h3>Your C++</h3>
                <span class="dirty" id="dsaDirty" hidden>Code changed. Press Visualize to trace it.</span>
                <div class="grow"></div>
                <button class="btn" id="dsaResetBtn" title="Put the concept's original code back">Reset code</button>
                <button class="btn primary" id="dsaRunBtn" title="Run and trace (Ctrl+Enter)">Visualize<span class="kbd">Ctrl+↵</span></button>
              </div>
              <div class="editor">
                <div class="gutter"><pre id="dsaNums"></pre></div>
                <div class="codebox">
                  <div class="bands" id="dsaBands"></div>
                  <pre id="dsaHl" aria-hidden="true"></pre>
                  <textarea id="dsaSrc" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="C++ code"></textarea>
                </div>
              </div>
              <div class="io">
                <label for="dsaStdin">Input <span style="font-weight:400;color:var(--muted)">(what cin reads)</span></label>
                <textarea id="dsaStdin" spellcheck="false" placeholder="Numbers or words, separated by spaces or new lines"></textarea>
                <label for="dsaConsole">Output</label>
                <div class="console" id="dsaConsole" role="log"></div>
              </div>
              <details class="help">
                <summary>Which C++ works here?</summary>
                <ul>
                  <li><code>int</code>, <code>long long</code>, <code>double</code>, <code>bool</code>, <code>char</code>, <code>string</code>, <code>auto</code>, arrays and 2D arrays</li>
                  <li><code>vector</code>, <code>stack</code>, <code>queue</code>, <code>deque</code>, <code>priority_queue</code>, <code>map</code>, <code>unordered_map</code>, <code>set</code>, <code>unordered_set</code>, <code>pair</code></li>
                  <li>Functions, recursion, references, structs and classes with constructors, pointers (<code>new</code>, <code>delete</code>, <code>nullptr</code>), lambdas</li>
                  <li><code>sort</code>, <code>reverse</code>, <code>swap</code>, <code>min</code>, <code>max</code>, <code>find</code>, <code>accumulate</code>, <code>lower_bound</code>, <code>cin</code>, <code>cout</code></li>
                </ul>
              </details>
            </section>
            <section class="right" aria-label="Visualization">
              <div class="controls">
                <button class="ctl" id="dsaFirstBtn" title="First step (Home)" aria-label="First step"><svg viewBox="0 0 16 16"><path d="M3 2v12M13 2L6 8l7 6z" fill="currentColor" stroke="currentColor" stroke-width="1.5"/></svg></button>
                <button class="ctl" id="dsaPrevBtn" title="Step back (Left arrow)" aria-label="Step back"><svg viewBox="0 0 16 16"><path d="M11 2L4 8l7 6z" fill="currentColor"/></svg></button>
                <button class="ctl play" id="dsaPlayBtn" title="Play (Space)" aria-label="Play"><svg viewBox="0 0 16 16" id="dsaPlayIcon"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg></button>
                <button class="ctl" id="dsaNextBtn" title="Step forward (Right arrow)" aria-label="Step forward"><svg viewBox="0 0 16 16"><path d="M5 2l7 6-7 6z" fill="currentColor"/></svg></button>
                <button class="ctl" id="dsaLastBtn" title="Last step (End)" aria-label="Last step"><svg viewBox="0 0 16 16"><path d="M13 2v12M3 2l7 6-7 6z" fill="currentColor" stroke="currentColor" stroke-width="1.5"/></svg></button>
                <input class="scrub" id="dsaScrub" type="range" min="0" max="0" value="0" aria-label="Step">
                <span class="stepno" id="dsaStepNo">step 0 of 0</span>
                <label class="speed" for="dsaSpeedSel">Speed <select id="dsaSpeedSel"><option value="900">Slow</option><option value="450" selected>Normal</option><option value="160">Fast</option></select></label>
                <label class="tog"><input type="checkbox" id="dsaBarsBox"> Bars</label>
              </div>
              <div class="nowline" id="dsaNowline"></div>
              <div class="vizscroll" id="dsaViz"></div>
            </section>
          </div>
        `;
        this.wireEvents();
      }

      stopPlay();
      const k = order.indexOf(example);
      const prevEx = k > 0 ? order[k - 1] : null;
      const nextEx = k >= 0 && k < order.length - 1 ? order[k + 1] : null;
      const conceptEl = document.getElementById("dsaConcept");
      if (conceptEl) {
        conceptEl.innerHTML =
          `<div class="eyebrow">${
            example.level ? `<span class="lvl lvl-${example.level}">${LEVEL_NAME[example.level]}</span>` : ""
          }${esc(example.group)}${k >= 0 ? ` · ${k + 1} of ${order.length}` : ""}</div>` +
          `<h2>${esc(example.title)}</h2>` +
          `<p>${example.concept}</p>` +
          `<div class="cx">${
            example.time ? `<span><b>Time</b>${esc(example.time)}</span><span><b>Space</b>${esc(example.space)}</span>` : ""
          }` +
          `<label style="display:inline-flex;align-items:center;gap:5px;font-size:0.8rem;color:var(--muted);cursor:pointer;margin-left:4px;"><input type="checkbox" id="dsaDoneBox" ${
            done.has(example.id) ? "checked" : ""
          }> Done</label>` +
          `<span class="grow"></span>` +
          (k >= 0
            ? `<a class="btn" href="#/dsa/${prevEx ? prevEx.id : example.id}" ${
                prevEx ? "" : 'style="pointer-events:none;opacity:0.45"'
              }>Previous</a><a class="btn" href="#/dsa/${nextEx ? nextEx.id : example.id}" ${
                nextEx ? "" : 'style="pointer-events:none;opacity:0.45"'
              }>Next</a>`
            : "") +
          `</div>`;

        const doneBox = document.getElementById("dsaDoneBox");
        if (doneBox) {
          doneBox.onchange = (e) => {
            this.setDone(example.id, e.target.checked);
          };
        }
      }

      const ta = document.getElementById("dsaSrc");
      const stdinEl = document.getElementById("dsaStdin");
      const barsBox = document.getElementById("dsaBarsBox");
      if (ta) {
        ta.value = example.code;
        ta.scrollTop = 0;
      }
      if (stdinEl) stdinEl.value = example.input || "";
      if (barsBox) barsBox.checked = store.get("bars:" + example.id, !!example.bars);
      store.set("example", example.id);
      paint();
      visualize();
    },

    wireEvents() {
      const ta = document.getElementById("dsaSrc");
      const stdinEl = document.getElementById("dsaStdin");
      const dirtyEl = document.getElementById("dsaDirty");
      const barsBox = document.getElementById("dsaBarsBox");
      const resetBtn = document.getElementById("dsaResetBtn");
      const runBtn = document.getElementById("dsaRunBtn");
      const firstBtn = document.getElementById("dsaFirstBtn");
      const prevBtn = document.getElementById("dsaPrevBtn");
      const nextBtn = document.getElementById("dsaNextBtn");
      const lastBtn = document.getElementById("dsaLastBtn");
      const playBtn = document.getElementById("dsaPlayBtn");
      const speedSel = document.getElementById("dsaSpeedSel");
      const scrub = document.getElementById("dsaScrub");
      const viz = document.getElementById("dsaViz");
      const codeViewBtn = document.getElementById("dsaCodeViewBtn");
      const vizViewBtn = document.getElementById("dsaVizViewBtn");
      const setMobileView = (view) => {
        const wb = document.getElementById("dsaWorkbench");
        if (!wb) return;
        const showViz = view === "visualization";
        wb.classList.toggle("mobile-visualization", showViz);
        wb.classList.toggle("mobile-code", !showViz);
        if (codeViewBtn) {
          codeViewBtn.classList.toggle("on", !showViz);
          codeViewBtn.setAttribute("aria-selected", String(!showViz));
        }
        if (vizViewBtn) {
          vizViewBtn.classList.toggle("on", showViz);
          vizViewBtn.setAttribute("aria-selected", String(showViz));
        }
      };
      if (codeViewBtn) codeViewBtn.onclick = () => setMobileView("code");
      if (vizViewBtn) vizViewBtn.onclick = () => setMobileView("visualization");

      if (ta) {
        ta.addEventListener("scroll", () => {
          const pre = document.getElementById("dsaHl");
          const nums = document.getElementById("dsaNums");
          const bands = document.getElementById("dsaBands");
          if (pre) {
            pre.scrollTop = ta.scrollTop;
            pre.scrollLeft = ta.scrollLeft;
          }
          if (nums) nums.style.transform = `translateY(${-ta.scrollTop}px)`;
          if (bands) bands.style.transform = `translateY(${-ta.scrollTop}px)`;
        });
        ta.addEventListener("input", () => {
          paint();
          if (trace && !dirty) {
            dirty = true;
            if (dirtyEl) dirtyEl.hidden = false;
            stopPlay();
            markLines();
          }
        });
        ta.addEventListener("keydown", (e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            visualize();
            return;
          }
          if (e.key === "Tab" && !e.shiftKey) {
            e.preventDefault();
            document.execCommand("insertText", false, "    ") ||
              (ta.setRangeText("    ", ta.selectionStart, ta.selectionEnd, "end"), paint());
          }
        });
      }
      if (stdinEl) {
        stdinEl.addEventListener("input", () => {
          if (trace && !dirty) {
            dirty = true;
            if (dirtyEl) dirtyEl.hidden = false;
          }
        });
      }
      if (resetBtn) {
        resetBtn.onclick = () => {
          if (example) this.renderExample(example.id, document.getElementById("main"));
        };
      }
      if (runBtn) runBtn.onclick = () => {
        visualize();
        if (window.innerWidth <= 760) setMobileView("visualization");
      };
      if (barsBox) {
        barsBox.addEventListener("change", (e) => {
          if (example) store.set("bars:" + example.id, e.target.checked);
          showStep();
        });
      }
      if (firstBtn) firstBtn.onclick = () => { stopPlay(); go(0); };
      if (prevBtn) prevBtn.onclick = () => { stopPlay(); go(idx - 1); };
      if (nextBtn) nextBtn.onclick = () => { stopPlay(); go(idx + 1); };
      if (lastBtn) lastBtn.onclick = () => { stopPlay(); go(1e9); };
      if (playBtn) playBtn.onclick = play;
      if (speedSel) {
        speedSel.addEventListener("change", () => {
          if (playTimer) {
            stopPlay();
            play();
          }
        });
      }
      if (scrub) {
        scrub.addEventListener("input", (e) => {
          stopPlay();
          go(+e.target.value);
        });
      }
      if (viz && typeof VZ !== "undefined") {
        viz.addEventListener("click", (e) => {
          const b = e.target.closest("[data-yaw],[data-pitch]");
          if (!b) return;
          if (b.dataset.yaw) VZ.state.yaw += +b.dataset.yaw;
          if (b.dataset.pitch) VZ.state.pitch = VZ.state.pitch >= 60 ? 0 : VZ.state.pitch + +b.dataset.pitch;
          showStep();
        });
        viz.addEventListener("pointerdown", (e) => {
          const svg = e.target.closest("svg.g3");
          if (!svg) return;
          e.preventDefault();
          let x0 = e.clientX,
            y0 = e.clientY,
            raf = 0;
          const move = (ev) => {
            VZ.state.yaw += (ev.clientX - x0) * 0.6;
            VZ.state.pitch = Math.max(-10, Math.min(80, VZ.state.pitch - (ev.clientY - y0) * 0.4));
            x0 = ev.clientX;
            y0 = ev.clientY;
            if (!raf)
              raf = requestAnimationFrame(() => {
                raf = 0;
                showStep();
              });
          };
          const up = () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
          };
          window.addEventListener("pointermove", move);
          window.addEventListener("pointerup", up);
        });
      }
    },
  };

  window.addEventListener("keydown", (e) => {
    const wb = document.getElementById("dsaWorkbench");
    if (!wb || !wb.isConnected) return;
    const t = e.target;
    const ta = document.getElementById("dsaSrc");
    const stdinEl = document.getElementById("dsaStdin");
    if (t === ta || t === stdinEl || (t && (t.tagName === "SELECT" || (t.tagName === "INPUT" && t.type !== "range")))) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stopPlay();
      go(idx + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stopPlay();
      go(idx - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      stopPlay();
      go(0);
    } else if (e.key === "End") {
      e.preventDefault();
      stopPlay();
      go(1e9);
    } else if (e.key === " " && t.tagName !== "BUTTON") {
      e.preventDefault();
      play();
    }
  });
})();
