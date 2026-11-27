// Code Study Bench - Native C++ & C# interactive workbenches
// Integrated into Learn 3D Math platform alongside SQL Study Bench.
window.L3D = window.L3D || {};

(function () {
  "use strict";

  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const textOf = (html) =>
    (new DOMParser().parseFromString(html, "text/html").body.textContent || "").replace(/\s+/g, " ").trim();
  const trimCode = (s) => String(s).replace(/\r\n?/g, "\n").replace(/^\n+/, "").replace(/\s+$/, "");
  const normCode = (s) =>
    String(s)
      .replace(/\r\n?/g, "\n")
      .split("\n")
      .map((l) => l.replace(/\s+$/, ""))
      .join("\n")
      .trim();
  const normOut = (s) =>
    String(s)
      .replace(/\r\n?/g, "\n")
      .split("\n")
      .map((l) => l.replace(/\s+$/, ""))
      .join("\n")
      .replace(/\n+$/, "");
  const cssId = (k) => String(k).replace(/[^\w-]/g, "_");

  const LEVELS = { e: "easy", i: "intermediate", a: "advanced", h: "hard" };
  const LV_ORDER = ["easy", "intermediate", "advanced", "hard"];
  const LV_NAME = { easy: "Easy", intermediate: "Intermediate", advanced: "Advanced", hard: "Hard" };
  const KIND_NAME = { predict: "What does it print?", write: "Write it", think: "Think about it" };
  const CS_CRASH = -532462766;

  // Syntax Highlighters
  const CPP_KW = new Set(
    "alignas alignof and asm auto bool break case catch char char8_t char16_t char32_t class co_await co_return co_yield concept const consteval constexpr constinit const_cast continue decltype default delete do double dynamic_cast else enum explicit export extern false float for friend goto if inline int long mutable namespace new noexcept not nullptr operator or private protected public register reinterpret_cast requires return short signed sizeof static static_assert static_cast struct switch template this thread_local throw true try typedef typeid typename union unsigned using virtual void volatile wchar_t while override final".split(" ")
  );
  const CPP_TY = new Set(
    "std string vector array map multimap unordered_map set multiset unordered_set deque list forward_list pair tuple optional variant any unique_ptr shared_ptr weak_ptr size_t ptrdiff_t int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t string_view span function thread jthread mutex lock_guard unique_lock scoped_lock atomic future promise async cout cin cerr clog endl ostream istream ostringstream istringstream stringstream ifstream ofstream exception runtime_error logic_error out_of_range invalid_argument views ranges chrono initializer_list nullopt_t monostate".split(" ")
  );
  const CPP_TOK = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(^[ \t]*#[^\n]*)|(R"\([\s\S]*?\)"|"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|(\b(?:0[xX][0-9a-fA-F']+|\d[\d']*(?:\.\d+)?(?:[eE][+-]?\d+)?)[uUlLfFzZ]*\b)|([A-Za-z_]\w*)|([\s\S])/gm;

  function hlCpp(src) {
    let out = "";
    src.replace(CPP_TOK, (m, c, p, s, n, w, o, i) => {
      if (c) out += '<span class="c">' + esc(c) + "</span>";
      else if (p) out += '<span class="p">' + esc(p) + "</span>";
      else if (s) out += '<span class="s">' + esc(s) + "</span>";
      else if (n) out += '<span class="n">' + n + "</span>";
      else if (w) {
        if (CPP_KW.has(w)) out += '<span class="k">' + w + "</span>";
        else if (CPP_TY.has(w)) out += '<span class="ty">' + w + "</span>";
        else if (/^\s*\(/.test(src.slice(i + w.length, i + w.length + 3))) out += '<span class="f">' + w + "</span>";
        else out += w;
      } else out += esc(o);
      return m;
    });
    return out;
  }

  const CS_KW = new Set(
    "abstract as async await base bool break byte case catch char checked class const continue decimal default delegate do double dynamic else enum event explicit extern false finally fixed float for foreach get goto if implicit in init int interface internal is lock long namespace new null object operator out override params partial private protected public readonly record ref required return sbyte sealed set short sizeof stackalloc static string struct switch this throw true try typeof uint ulong unchecked unsafe ushort using var virtual void volatile when where while with yield nint nuint and or not managed scoped file value global nameof".split(" ")
  );
  const CS_TY = new Set(
    "Console Math String List Dictionary HashSet Queue Stack Task ValueTask Span Memory ReadOnlySpan Func Action Exception DateTime TimeSpan Guid Enumerable StringBuilder HttpClient WebApplication Results TypedResults IServiceCollection ILogger IEnumerable IAsyncEnumerable IDisposable IAsyncDisposable CancellationToken Interlocked Parallel Thread Encoding JsonSerializer".split(" ")
  );
  const CS_TOK = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(^[ \t]*#[^\n]*)|(\$*"""[\s\S]*?"""|\$?@\$?"(?:[^"]|"")*"?|\$?"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|(\b(?:0[xXbB][0-9a-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)(?:[uU][lL]?|[lL][uU]?|[mMfFdD])?\b)|(@?[A-Za-z_]\w*)|([\s\S])/gm;

  function hlCs(src) {
    let out = "";
    src.replace(CS_TOK, (m, c, p, s, n, w, o, i) => {
      if (c) out += '<span class="c">' + esc(c) + "</span>";
      else if (p) out += '<span class="p">' + esc(p) + "</span>";
      else if (s) out += '<span class="s">' + esc(s) + "</span>";
      else if (n) out += '<span class="n">' + n + "</span>";
      else if (w) {
        const after = src.slice(i + w.length, i + w.length + 3),
          before = src[i - 1];
        if (CS_KW.has(w)) out += '<span class="k">' + w + "</span>";
        else if (/^\s*[(<]/.test(after) && /^[A-Z]/.test(w) && !CS_TY.has(w) && before !== "." && /^\s*</.test(after))
          out += '<span class="ty">' + w + "</span>";
        else if (/^\s*\(/.test(after)) out += '<span class="f">' + w + "</span>";
        else if (CS_TY.has(w) || (/^[A-Z]/.test(w) && before !== ".")) out += '<span class="ty">' + w + "</span>";
        else out += w;
      } else out += esc(o);
      return m;
    });
    return out;
  }

  function makeStore(prefix) {
    return {
      get(k, d) {
        try {
          const v = localStorage.getItem(prefix + k);
          return v == null ? d : JSON.parse(v);
        } catch (e) {
          return d;
        }
      },
      set(k, v) {
        try {
          localStorage.setItem(prefix + k, JSON.stringify(v));
        } catch (e) {}
      },
    };
  }

  function createBenchState(cfg) {
    const store = makeStore(cfg.storePrefix);
    const tracks = cfg.getTracks();
    const outputs = cfg.getOutputs();
    const programs = {};
    const byCode = new Map();
    const flat = [];
    const progKey = (code, stdin) => normCode(code) + "\u0000" + normOut(stdin || "");

    function reg(id, code, stdin, title) {
      if (!id || code == null) return;
      programs[id] = { code: trimCode(code), stdin: stdin || "", title };
      if (!byCode.has(progKey(code, stdin))) byCode.set(progKey(code, stdin), id);
    }

    tracks.forEach((tr) =>
      tr.parts.forEach((p) =>
        p.topics.forEach((t) => {
          t.track = tr;
          t.part = p.name;
          flat.push(t);
          (t.examples || []).forEach((ex) => reg(ex.id, ex.code != null ? ex.code : ex.src, ex.stdin, ex.t));
          (t.bugs || []).forEach((b) => reg(b.id, b.code != null ? b.code : b.src, b.stdin, b.t));
          (t.practice || []).forEach((q, k) => {
            q.lv = LEVELS[q.lv] || q.lv || "easy";
            q.kind = q.kind || (q.answer ? "think" : "write");
            q.key = q.id || t.id + ":" + k;
            reg(q.id, q.code, q.stdin, textOf(q.q));
          });
        })
      )
    );

    return {
      cfg,
      store,
      tracks,
      outputs,
      programs,
      byCode,
      flat,
      progKey,
      done: new Set(store.get("done", [])),
      solved: new Set(store.get("solved", [])),
      loadedId: null,
      currentTopic: null,
    };
  }

  const STATES = {};
  function getState(benchKey) {
    if (STATES[benchKey]) return STATES[benchKey];
    if (benchKey === "cpp") {
      STATES.cpp = createBenchState({
        key: "cpp",
        name: "C++ Study Bench",
        shortLabel: "C++20",
        consoleTitle: "C++ Workbench",
        engineLabel: "MSVC 19.44 · C++20",
        errLabel: "Compiler error (MSVC)",
        stderrLabel: "Error stream (cerr)",
        storePrefix: "cpb:",
        routePrefix: "#/cpp/",
        starterCode: (n, lv, title, task) =>
          `// ${n} (${lv}), ${title}\n${task}\n#include <iostream>\n\nint main() {\n    \n}\n`,
        getTracks: () =>
          [
            typeof TRACK_ZERO === "undefined" ? null : TRACK_ZERO,
            typeof TRACK_DEPTH === "undefined" ? null : TRACK_DEPTH,
            typeof TRACK_EXPERT === "undefined" ? null : TRACK_EXPERT,
          ].filter(Boolean),
        getOutputs: () => window.CPP_OUTPUTS || {},
        hl: hlCpp,
      });
      return STATES.cpp;
    }
    if (benchKey === "cs") {
      STATES.cs = createBenchState({
        key: "cs",
        name: "C# Study Bench",
        shortLabel: "C# 14",
        consoleTitle: "C# Workbench",
        engineLabel: ".NET 10 · C# 14",
        errLabel: "Compiler error (C#)",
        stderrLabel: "Error stream (Console.Error)",
        storePrefix: "csb:",
        routePrefix: "#/cs/",
        starterCode: (n, lv, title, task) =>
          `// ${n} (${lv}), ${title}\n${task}\nusing System;\n\n`,
        getTracks: () =>
          [
            typeof CS_ZERO === "undefined" ? null : CS_ZERO,
            typeof CS_DOTNET === "undefined" ? null : CS_DOTNET,
            typeof CS_WEB === "undefined" ? null : CS_WEB,
            typeof CS_EXPERT === "undefined" ? null : CS_EXPERT,
          ].filter(Boolean),
        getOutputs: () => window.CS_OUTPUTS || {},
        hl: hlCs,
      });
      return STATES.cs;
    }
    return null;
  }

  function outHtml(st, id) {
    const r = st.outputs[id];
    if (!r) return "";
    const p = st.programs[id];
    let h = "";
    if (p && p.stdin) h += `<div class="oh">Input</div><pre>${esc(p.stdin)}</pre>`;
    if (r.err) return `<div class="out cerr">${h}<div class="oh">${esc(st.cfg.errLabel)}</div><pre>${esc(r.err)}</pre></div>`;
    const exit =
      st.cfg.key === "cs" && r.exit === CS_CRASH
        ? '<span class="exitc">ended with an unhandled exception</span>'
        : r.exit
        ? `<span class="exitc">exit code ${r.exit}</span>`
        : "";
    h += `<div class="oh">Output${exit}</div><pre>${
      r.out ? esc(r.out.replace(/\n$/, "")) : '<span class="empty-out">(prints nothing)</span>'
    }</pre>`;
    if (r.stderr) h += `<div class="oh">${esc(st.cfg.stderrLabel)}</div><pre>${esc(r.stderr.replace(/\n$/, ""))}</pre>`;
    return `<div class="out">${h}</div>`;
  }

  function termHtml(st, id) {
    const r = st.outputs[id];
    if (r.err) return `<div class="res-h">${esc(st.cfg.errLabel)}</div><pre class="term cerr">${esc(r.err)}</pre>`;
    const exitStr =
      st.cfg.key === "cs" && r.exit === CS_CRASH
        ? " · ended with an unhandled exception"
        : r.exit
        ? " · exit code " + r.exit
        : "";
    let h = `<div class="res-h">Output${exitStr}</div><pre class="term">${
      r.out ? esc(r.out.replace(/\n$/, "")) : '<span class="empty-out">(prints nothing)</span>'
    }</pre>`;
    if (r.stderr)
      h += `<div class="res-h" style="margin-top:10px">${esc(st.cfg.stderrLabel)}</div><pre class="term">${esc(
        r.stderr.replace(/\n$/, "")
      )}</pre>`;
    return h;
  }

  const CODE_CACHE = {};
  let codeSeq = 0;

  function makeCodeBlock(st, code, label, opts = {}) {
    const cid = "cb" + ++codeSeq;
    CODE_CACHE[cid] = trimCode(code);
    const run = opts.id && st.outputs[opts.id] ? `<button class="btn primary" data-run="${esc(opts.id)}">Run</button>` : "";
    const out = opts.out && opts.id ? outHtml(st, opts.id) : "";
    return `<div class="code"><div class="bar"><span>${esc(label || st.cfg.shortLabel)}</span><span class="grow"></span>${run}<button class="btn" data-copy="${cid}">Copy</button></div><pre>${st.cfg.hl(
      CODE_CACHE[cid]
    )}</pre>${out}</div>`;
  }

  function practiceProgress(st, t) {
    const P = (t.practice || []).filter((p) => p.kind !== "think");
    return P.filter((p) => st.solved.has(p.key)).length + " of " + P.length + " solved";
  }

  function applyLevelFilter(filter) {
    document.querySelectorAll(".lvbtn").forEach((b) => b.classList.toggle("on", b.dataset.lv === filter));
    document.querySelectorAll(".practice[data-level]").forEach((c) => {
      c.hidden = filter !== "all" && c.dataset.level !== filter;
    });
  }

  let activeBenchKey = null;

  L3D.codeBench = {
    getTracks(benchKey) {
      const st = getState(benchKey);
      return st ? st.tracks : [];
    },
    getFlat(benchKey) {
      const st = getState(benchKey);
      return st ? st.flat : [];
    },
    getDone(benchKey) {
      const st = getState(benchKey);
      return st ? st.done : new Set();
    },
    setDone(benchKey, id, isDone) {
      const st = getState(benchKey);
      if (!st) return;
      isDone ? st.done.add(id) : st.done.delete(id);
      st.store.set("done", [...st.done]);
      if (typeof L3D.renderSidebar === "function") L3D.renderSidebar();
    },
    renderTopic(benchKey, topicId, containerEl) {
      const st = getState(benchKey);
      if (!st) return;
      const t = st.flat.find((x) => x.id === topicId) || st.flat[0];
      if (!t) return;
      st.currentTopic = t;
      activeBenchKey = benchKey;
      document.title = `${t.title} · ${st.cfg.name} · Learn 3D Math`;

      let wb = document.getElementById("codeWorkbench");
      const needsMount = !wb || !wb.isConnected || wb.dataset.bench !== benchKey;
      if (needsMount) {
        containerEl.innerHTML = `
          <div class="sql-workbench" id="codeWorkbench" data-bench="${benchKey}">
            <article class="sql-lesson" id="codeLesson">
              <div class="sql-lesson-in" id="codeLessonIn"></div>
            </article>
            <section class="sql-console" id="codeConsole" aria-label="${esc(st.cfg.consoleTitle)}">
              <div class="sql-c-head">
                <div class="sql-c-left">
                  <span class="sql-c-title">${esc(st.cfg.consoleTitle)}</span>
                  <div class="sql-engine" title="Recorded compiler outputs">
                    <i class="sql-dot ok"></i>
                    <span class="lbl">${esc(st.cfg.engineLabel)}</span>
                  </div>
                </div>
                <div class="sql-c-actions">
                  <button class="sql-btn primary" id="codeRunBtn" title="Show recorded output (Ctrl+Enter)">▶ Run<span class="sql-kbd">Ctrl+↵</span></button>
                  <button class="sql-btn" id="codeCopyBtn" title="Copy code">Copy</button>
                  <button class="sql-btn" id="codeClearBtn" title="Clear editor">Clear</button>
                  <button class="sql-btn" id="codeWideBtn" title="Focus on the editor and output" aria-pressed="false">⤢ Focus</button>
                </div>
              </div>
              <div class="sql-editor" id="codeEditorBox">
                <pre id="codeHl" aria-hidden="true"></pre>
                <textarea id="codeQuery" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Code editor"></textarea>
              </div>
              <div class="cb-stdin-wrap">
                <label for="codeStdin">Input (stdin)</label>
                <textarea id="codeStdin" spellcheck="false" placeholder="Optional input lines for cin / Console.ReadLine"></textarea>
              </div>
              <div class="sql-resizer" id="codeResizer" title="Drag to resize"></div>
              <div class="sql-results" id="codeResults"></div>
            </section>
          </div>
        `;
        this.wireConsoleEvents(st);
      }

      // Build Lesson Content
      for (const k in CODE_CACHE) delete CODE_CACHE[k];
      const i = st.flat.indexOf(t);
      const prev = st.flat[i - 1];
      const next = st.flat[i + 1];
      const pillClass = t.track.level === "Advanced" ? " adv" : t.track.level === "Expert" ? " wb" : "";
      let lvFilter = st.store.get("lv", "all");

      let h = `<div class="eyebrow"><span class="pill${pillClass}">${esc(t.track.level)}</span><span>${esc(
        t.track.name
      )} · ${esc(t.part)}</span></div><h1>${esc(t.title)}</h1>`;

      if (t.plain) h += `<div class="box plain"><b>In plain words</b><p>${t.plain}</p></div>`;
      if (t.think) h += `<div class="box think"><b>Think of it like this</b><p>${t.think}</p></div>`;
      if (t.syntax) h += "<h2>Syntax</h2>" + makeCodeBlock(st, t.syntax, "Syntax");
      if (t.body) h += t.body;

      if (t.examples && t.examples.length) {
        h += "<h2>Examples</h2>";
        t.examples.forEach((ex) => {
          const label = ex.label || (ex.id && /-cerr$/.test(ex.id) ? `${st.cfg.shortLabel} · does not compile` : st.cfg.shortLabel);
          h += `<div class="ex"><h3>${ex.t}</h3>${makeCodeBlock(st, ex.code != null ? ex.code : ex.src, label, {
            id: ex.id,
            out: true,
          })}${ex.expect ? `<p class="expect"><b>Notice:</b> ${ex.expect}</p>` : ""}</div>`;
        });
      }

      (t.warn || []).forEach((w) => {
        h += `<div class="box warn"><b>What goes wrong</b><p>${w}</p></div>`;
      });
      (t.tips || []).forEach((w) => {
        h += `<div class="box tip"><b>Tip</b><p>${w}</p></div>`;
      });

      if (t.bugs && t.bugs.length) {
        h += "<h2>Spot the bug</h2>";
        t.bugs.forEach((b, k) => {
          h += `<details class="bug"><summary>Bug ${k + 1}: ${esc(b.t)}</summary>${makeCodeBlock(
            st,
            b.code != null ? b.code : b.src,
            b.id ? `${st.cfg.shortLabel} · find the problem` : "Find the problem",
            { id: b.id }
          )}<div class="ans"><b>Answer.</b> ${b.a}${
            b.id && st.outputs[b.id] ? outHtml(st, b.id) : ""
          }</div></details>`;
        });
      }

      const P = t.practice || [];
      if (P.length) {
        h +=
          "<h2>Try it yourself</h2><p><b>What does it print?</b> questions are checked against the recorded compiler output. For <b>Write it</b> questions, try writing your solution in the workbench and compare with the solution's output.</p>";
        h +=
          '<div class="lvbar" role="group" aria-label="Show questions by level">' +
          ["all"]
            .concat(LV_ORDER)
            .map(
              (l) =>
                `<button class="lvbtn${l === lvFilter ? " on" : ""}" data-lv="${l}">${l === "all" ? "All" : LV_NAME[l]} <span>${
                  l === "all" ? P.length : P.filter((p) => p.lv === l).length
                }</span></button>`
            )
            .join("") +
          `<span class="lvprog" id="lvprog">${practiceProgress(st, t)}</span></div>`;

        const order = P.map((p, k) => ({ p, k })).sort(
          (a, b) => LV_ORDER.indexOf(a.p.lv) - LV_ORDER.indexOf(b.p.lv) || a.k - b.k
        );
        order.forEach(({ p }, n) => {
          const ok = st.solved.has(p.key);
          const hide = lvFilter !== "all" && lvFilter !== p.lv ? " hidden" : "";
          const head = `<div class="q"><b>Q${n + 1}</b><div><span class="lv lv-${p.lv}">${LV_NAME[p.lv]}</span> <span class="kind-tag">${KIND_NAME[p.kind]}</span><p>${p.q}</p></div>${
            ok ? '<span class="ok-badge">✓ Solved</span>' : ""
          }</div>`;
          const k = esc(p.key);
          h += `<div class="practice${ok ? " solved" : ""}" id="pr-${cssId(p.key)}" data-level="${p.lv}"${hide}>` + head;
          if (p.kind === "think") {
            h += `<details><summary>Show the answer</summary><p>${p.answer}</p></details></div>`;
          } else if (p.kind === "predict") {
            h += makeCodeBlock(st, p.code, st.cfg.shortLabel, {});
            if (p.stdin)
              h += `<p class="expect" style="color:var(--muted);font-size:.9rem;margin:4px 0 0">Input given to the program: <code>${esc(
                p.stdin.replace(/\n/g, " ⏎ ")
              )}</code></p>`;
            h += `<textarea class="guess" id="g-${cssId(p.key)}" spellcheck="false" placeholder="Type exactly what it prints, line by line"></textarea>`;
            h += `<div class="acts"><button class="btn primary" data-pcheck="${k}">Check my answer</button><button class="btn" data-preveal="${k}">Show the real output</button></div>`;
            h += '<div class="pres"></div></div>';
          } else {
            h += `<div class="acts"><button class="btn" data-pstart="${k}">Start in workbench</button><button class="btn" data-pself="${k}">${
              ok ? "Mark as not solved" : "I've solved it"
            }</button></div>`;
            if (p.hint) h += `<details><summary>Hint</summary><p>${p.hint}</p></details>`;
            h += `<details><summary>Show a solution</summary>${makeCodeBlock(st, p.code, "Solution", {
              id: p.id,
              out: true,
            })}</details>`;
            h += '<div class="pres"></div></div>';
          }
        });
      }

      h += `<label class="markdone"><input type="checkbox" id="codeDoneBox" ${
        st.done.has(t.id) ? "checked" : ""
      }> I've finished this topic</label>`;
      h += `<nav class="pager">${
        prev ? `<a href="${st.cfg.routePrefix}${prev.id}"><small>Previous</small>${esc(prev.title)}</a>` : "<span></span>"
      }${
        next
          ? `<a href="${st.cfg.routePrefix}${next.id}" style="text-align:right"><small>Next</small>${esc(next.title)}</a>`
          : ""
      }</nav>`;

      const lessonIn = document.getElementById("codeLessonIn");
      if (lessonIn) {
        lessonIn.innerHTML = h;
        const doneBox = document.getElementById("codeDoneBox");
        if (doneBox) {
          doneBox.onchange = (e) => {
            this.setDone(benchKey, t.id, e.target.checked);
          };
        }
      }

      const lesson = document.getElementById("codeLesson");
      if (lesson) lesson.scrollTop = 0;
    },

    wireConsoleEvents(st) {
      const ta = document.getElementById("codeQuery");
      const pre = document.getElementById("codeHl");
      const stdinEl = document.getElementById("codeStdin");
      const resultsEl = document.getElementById("codeResults");
      const runBtn = document.getElementById("codeRunBtn");
      const copyBtn = document.getElementById("codeCopyBtn");
      const clearBtn = document.getElementById("codeClearBtn");
      const wideBtn = document.getElementById("codeWideBtn");

      const paint = () => {
        if (!ta || !pre) return;
        pre.innerHTML = st.cfg.hl(ta.value) + "\n";
        pre.scrollTop = ta.scrollTop;
        pre.scrollLeft = ta.scrollLeft;
        st.store.set("draft", ta.value);
      };

      const setEditor = (text, stdin = "", id = null) => {
        if (!ta || !stdinEl) return;
        ta.value = text;
        stdinEl.value = stdin;
        st.loadedId = id;
        st.store.set("stdin", stdin);
        st.store.set("loaded", id);
        paint();
      };

      const setResults = (html) => {
        if (resultsEl) resultsEl.innerHTML = html;
      };

      const run = () => {
        if (!ta || !stdinEl) return;
        const code = ta.value,
          input = stdinEl.value;
        if (!code.trim()) {
          setResults('<div class="msg info">The editor is empty. Press <b>Run</b> on an example, or write a program.</div>');
          return;
        }
        const id = st.byCode.get(st.progKey(code, input));
        if (id && st.outputs[id]) {
          st.loadedId = id;
          setResults(
            `<div class="res">${termHtml(
              st,
              id
            )}</div><p class="empty">Recorded by compiling this exact program with ${esc(st.cfg.engineLabel)}.</p>`
          );
          return;
        }
        let sameCode = null;
        for (const [k, v] of Object.entries(st.programs)) {
          if (normCode(v.code) === normCode(code)) {
            sameCode = k;
            break;
          }
        }
        let h =
          '<div class="msg no"><p><b>No recorded output for this version.</b> This bench shows real compiler output for the lesson programs, and does not compile custom edits in the browser.</p>';
        if (sameCode) {
          h += `<p>The code matches a lesson program recorded with different input:</p><pre class="term">${esc(
            st.programs[sameCode].stdin || "(none)"
          )}</pre>`;
        }
        h += '<div class="acts"><button class="btn" data-act="copy">Copy code</button>';
        if (sameCode) h += `<button class="btn" data-act="restore-input" data-pid="${esc(sameCode)}">Use recorded input</button>`;
        else if (st.loadedId && st.programs[st.loadedId]) h += '<button class="btn" data-act="restore">Undo changes</button>';
        h += "</div></div>";
        setResults(h);
      };

      if (ta && pre) {
        ta.addEventListener("input", paint);
        ta.addEventListener("scroll", () => {
          pre.scrollTop = ta.scrollTop;
          pre.scrollLeft = ta.scrollLeft;
        });
        ta.addEventListener("keydown", (e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            run();
            return;
          }
          if (e.key === "Tab" && !e.shiftKey) {
            e.preventDefault();
            document.execCommand("insertText", false, "    ") ||
              (ta.setRangeText("    ", ta.selectionStart, ta.selectionEnd, "end"), paint());
          }
        });
      }
      if (stdinEl) stdinEl.addEventListener("input", () => st.store.set("stdin", stdinEl.value));
      if (runBtn) runBtn.onclick = run;
      if (copyBtn) {
        copyBtn.onclick = () => {
          navigator.clipboard.writeText(ta.value).then(() => {
            copyBtn.textContent = "Copied ✓";
            setTimeout(() => (copyBtn.textContent = "Copy"), 1200);
          });
        };
      }
      if (clearBtn) {
        clearBtn.onclick = () => {
          setEditor("");
          setResults("");
          if (ta) ta.focus();
        };
      }

      // Retire the old hidden-console preference. Focus is now a single,
      // reversible editor/lesson control, so it can never leave a blank page.
      st.store.set("consoleMinimized", false);
      const showEditor = () => {
        const wb = document.getElementById("codeWorkbench");
        if (wb) wb.classList.remove("console-minimized", "wide");
        if (wideBtn) {
          wideBtn.setAttribute("aria-pressed", "false");
          wideBtn.textContent = "⤢ Focus editor";
          wideBtn.title = "Focus on the editor and output";
        }
        const consoleEl = document.getElementById("codeConsole");
        if (consoleEl && window.innerWidth <= 1180) consoleEl.scrollIntoView({ behavior: "smooth", block: "start" });
      };

      if (wideBtn) {
        wideBtn.onclick = () => {
          const wb = document.getElementById("codeWorkbench");
          if (!wb) return;
          wb.classList.remove("console-minimized");
          st.store.set("consoleMinimized", false);
          const w = wb.classList.toggle("wide");
          wideBtn.setAttribute("aria-pressed", String(w));
          wideBtn.textContent = w ? "⤡ Show lesson" : "⤢ Focus editor";
          wideBtn.title = w ? "Return to the lesson beside the editor" : "Focus on the editor and output";
        };
      }

      if (resultsEl) {
        resultsEl.addEventListener("click", (e) => {
          const b = e.target.closest("[data-act]");
          if (!b) return;
          if (b.dataset.act === "copy") {
            navigator.clipboard.writeText(ta.value).then(() => {
              b.textContent = "Copied ✓";
              setTimeout(() => (b.textContent = "Copy code"), 1200);
            });
          } else if (b.dataset.act === "restore") {
            const p = st.programs[st.loadedId];
            if (p) {
              setEditor(p.code, p.stdin, st.loadedId);
              run();
            }
          } else if (b.dataset.act === "restore-input") {
            const p = st.programs[b.dataset.pid];
            if (p && stdinEl) {
              stdinEl.value = p.stdin;
              st.store.set("stdin", p.stdin);
              run();
            }
          }
        });
      }

      // Drag to resize editor
      const resizer = document.getElementById("codeResizer");
      const box = document.getElementById("codeEditorBox");
      if (resizer && box) {
        let y0 = 0,
          h0 = 0;
        const move = (e) => {
          box.style.height = Math.max(120, h0 + e.clientY - y0) + "px";
        };
        const up = () => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
        };
        resizer.addEventListener("pointerdown", (e) => {
          y0 = e.clientY;
          h0 = box.offsetHeight;
          window.addEventListener("pointermove", move);
          window.addEventListener("pointerup", up);
        });
      }

      // Wire lesson interactions (once per workbench mount)
      const lessonEl = document.getElementById("codeLesson");
      if (lessonEl) {
        lessonEl.addEventListener("click", (e) => {
          const runEx = e.target.closest("[data-run]");
          if (runEx) {
            const p = st.programs[runEx.dataset.run];
            if (p) {
              setEditor(p.code, p.stdin, runEx.dataset.run);
              showEditor();
              run();
            }
            return;
          }
          const copyBtnEl = e.target.closest("[data-copy]");
          if (copyBtnEl) {
            const code = CODE_CACHE[copyBtnEl.dataset.copy] || "";
            navigator.clipboard.writeText(code).then(() => {
              copyBtnEl.textContent = "Copied ✓";
              setTimeout(() => (copyBtnEl.textContent = "Copy"), 1200);
            });
            return;
          }
          const lb = e.target.closest(".lvbtn");
          if (lb) {
            st.store.set("lv", lb.dataset.lv);
            applyLevelFilter(lb.dataset.lv);
            return;
          }
          const pc = e.target.closest("[data-pcheck]");
          if (pc) {
            const p = (st.currentTopic.practice || []).find((x) => x.key === pc.dataset.pcheck);
            if (!p) return;
            const box = document.querySelector("#pr-" + cssId(p.key) + " .pres");
            const r = st.outputs[p.id];
            if (!r) {
              box.innerHTML = '<div class="msg info">This question has no recorded output.</div>';
              return;
            }
            const guess = document.getElementById("g-" + cssId(p.key)).value;
            const expected = r.err ? "does not compile" : normOut(r.out || "");
            const got = normOut(guess);
            if (r.err ? /compile|error/i.test(got) : got === expected) {
              box.innerHTML = '<div class="msg">Correct! That is exactly what it prints.</div>';
              st.solved.add(p.key);
              st.store.set("solved", [...st.solved]);
              const card = document.getElementById("pr-" + cssId(p.key));
              if (card) {
                card.classList.add("solved");
                if (!card.querySelector(".ok-badge"))
                  card.querySelector(".q").insertAdjacentHTML("beforeend", '<span class="ok-badge">✓ Solved</span>');
              }
              const pr = document.getElementById("lvprog");
              if (pr) pr.textContent = practiceProgress(st, st.currentTopic);
            } else if (r.err) {
              box.innerHTML = '<div class="msg no">Not quite. Look again: would this program get past the compiler?</div>';
            } else {
              const E = expected.split("\n"),
                G = got.split("\n");
              let line = 0;
              while (line < E.length && E[line] === G[line]) line++;
              let why = got === "" ? "Type the output first." : `Line ${line + 1} is different.`;
              if (got && E.length !== G.length)
                why += ` The program prints ${E.length} line${E.length === 1 ? "" : "s"}; you wrote ${G.length}.`;
              box.innerHTML = `<div class="msg no">Not quite. ${why} Trace the code again, or press <b>Show the real output</b>.</div>`;
            }
            return;
          }
          const prBtn = e.target.closest("[data-preveal]");
          if (prBtn) {
            const p = (st.currentTopic.practice || []).find((x) => x.key === prBtn.dataset.preveal);
            if (p) {
              document.querySelector("#pr-" + cssId(p.key) + " .pres").innerHTML = outHtml(st, p.id);
            }
            return;
          }
          const ps = e.target.closest("[data-pstart]");
          if (ps) {
            const p = (st.currentTopic.practice || []).find((x) => x.key === ps.dataset.pstart);
            if (!p) return;
            const n = document.querySelector("#pr-" + cssId(p.key) + " .q > b").textContent;
            const task = textOf(p.q).replace(/(.{1,76})(\s|$)/g, "// $1\n");
            setEditor(
              p.starter ? trimCode(p.starter) : st.cfg.starterCode(n, LV_NAME[p.lv], st.currentTopic.title, task),
              p.stdin || "",
              null
            );
            showEditor();
            if (ta) ta.focus();
            setResults(
              `<div class="msg info">Write your answer for ${esc(n)} above, then compare with the solution's output.</div>`
            );
            return;
          }
          const pself = e.target.closest("[data-pself]");
          if (pself) {
            const p = (st.currentTopic.practice || []).find((x) => x.key === pself.dataset.pself);
            if (!p) return;
            const on = !st.solved.has(p.key);
            on ? st.solved.add(p.key) : st.solved.delete(p.key);
            st.store.set("solved", [...st.solved]);
            const card = document.getElementById("pr-" + cssId(p.key));
            if (card) {
              card.classList.toggle("solved", on);
              const badge = card.querySelector(".ok-badge");
              if (on && !badge) card.querySelector(".q").insertAdjacentHTML("beforeend", '<span class="ok-badge">✓ Solved</span>');
              else if (!on && badge) badge.remove();
            }
            pself.textContent = on ? "Mark as not solved" : "I've solved it";
            const prog = document.getElementById("lvprog");
            if (prog) prog.textContent = practiceProgress(st, st.currentTopic);
          }
        });
      }

      // Restore draft or first example
      const draft = st.store.get("draft", null);
      if (draft) {
        setEditor(draft, st.store.get("stdin", ""), st.store.get("loaded", null));
      } else {
        const first =
          (st.flat[0] && st.flat[0].examples && st.flat[0].examples.find((x) => x.id)) || Object.values(st.programs)[0];
        if (first) {
          const id = Object.keys(st.programs).find((k) => st.programs[k].code === trimCode(first.code || first.src || ""));
          if (id) setEditor(st.programs[id].code, st.programs[id].stdin, id);
        }
      }
      setResults(
        `<div class="empty"><p>Output appears here.</p><p style="font-size:0.85rem;color:var(--muted)">Press <b>Run</b> on any lesson example to load it with its recorded compiler output (${esc(
          st.cfg.engineLabel
        )}).</p></div>`
      );
    },
  };

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === "j" || e.key === "J")) {
      const wb = document.getElementById("codeWorkbench");
      if (wb && wb.isConnected && activeBenchKey) {
        e.preventDefault();
        const st = getState(activeBenchKey);
        const isMin = wb.classList.toggle("console-minimized");
        if (st) st.store.set("consoleMinimized", isMin);
      }
    }
  });
})();
