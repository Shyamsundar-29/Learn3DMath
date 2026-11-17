// SQL Study Bench - Interactive SQLite workbench & lesson runner
// Integrated into Learn 3D Math platform.
window.L3D = window.L3D || {};

(function () {
  "use strict";

  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const store = {
    get(k, d) {
      try {
        const v = localStorage.getItem("ssb:" + k);
        return v == null ? d : JSON.parse(v);
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem("ssb:" + k, JSON.stringify(v));
      } catch (e) {}
    },
  };

  const KW = new Set(
    (
      "ADD ALL ALTER ANALYZE AND ANY AS ASC BEGIN BETWEEN BY CALL CASCADE CASE CHECK COLUMN COMMIT CONFLICT CONSTRAINT CREATE " +
      "CROSS CURRENT CURRENT_DATE DATABASE DECLARE DEFAULT DELETE DESC DISTINCT DO DROP ELSE END EXCEPT EXCLUDED EXEC EXECUTE " +
      "EXISTS EXPLAIN FALSE FETCH FILTER FIRST FOLLOWING FOR FOREIGN FROM FULL FUNCTION GROUP HAVING IF IGNORE IN INDEX INNER " +
      "INSERT INTERSECT INTO IS JOIN KEY LEFT LIKE LIMIT MATCHED MATERIALIZED MERGE NEXT NOT NOTHING NULL OF OFFSET ON ONLY " +
      "OR ORDER OUTER OVER PARTITION PLAN PRAGMA PRECEDING PRIMARY PROCEDURE QUERY RANGE RECURSIVE REFERENCES REPLACE RETURN " +
      "RETURNS RIGHT ROLLBACK ROW ROWS SELECT SET TABLE TEMP THEN TO TOP TRANSACTION TRIGGER TRUE TRUNCATE UNBOUNDED UNION " +
      "UNIQUE UPDATE USING VALUES VIEW WHEN WHERE WHILE WITH INT INTEGER VARCHAR CHAR DECIMAL DATE DATETIME TIMESTAMP TEXT " +
      "REAL FLOAT BIGINT BOOLEAN NUMERIC AFTER BEFORE EACH INSTEAD INCLUDE TRY CATCH THROW OUTPUT INOUT OUT LANGUAGE DELIMITER " +
      "LOOP EXIT RAISE EXCEPTION OTHERS USE"
    ).split(" ")
  );
  const TOK = /(--[^\n]*|\/\*[\s\S]*?\*\/|\/\/ [^\n]*)|('(?:[^']|'')*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|([\s\S])/g;

  function hl(src) {
    let out = "";
    src.replace(TOK, (m, c, s, n, w, o, i) => {
      if (c) out += '<span class="c">' + esc(c) + "</span>";
      else if (s) out += '<span class="s">' + esc(s) + "</span>";
      else if (n) out += '<span class="n">' + n + "</span>";
      else if (w) {
        if (KW.has(w.toUpperCase())) out += '<span class="k">' + w + "</span>";
        else if (src[i + w.length] === "(") out += '<span class="f">' + w + "</span>";
        else out += w;
      } else out += esc(o);
      return m;
    });
    return out;
  }

  // Database state
  let SQL = null;
  let db = null;
  let active = "guide";
  let saveNote = "";
  const dbs = {};
  let sqlInitPromise = null;

  function getSqlData() {
    return (
      L3D.sqlData || {
        seeds: {},
        dbNames: { guide: "Guide database", workbook: "Workbook database" },
        tracks: [],
        flat: [],
        practice: {},
        levels: {},
      }
    );
  }

  function initEngine() {
    if (sqlInitPromise) return sqlInitPromise;
    if (typeof initSqlJs !== "function") {
      sqlInitPromise = Promise.reject(new Error("initSqlJs is not loaded"));
      return sqlInitPromise;
    }
    sqlInitPromise = initSqlJs()
      .then((S) => {
        SQL = S;
        const seeds = getSqlData().seeds;
        for (const name of Object.keys(seeds)) {
          dbs[name] = loadSaved(name) || seedDb(name);
        }
        saveNote = "saved in this browser";
        db = dbs[active] || dbs.guide || null;
        engineLabel();
        return SQL;
      })
      .catch((err) => {
        console.error("Failed to initialize SQLite:", err);
        const dot = document.getElementById("sqlEngineDot");
        const lbl = document.getElementById("sqlEngineLbl");
        if (dot) dot.className = "sql-dot bad";
        if (lbl) lbl.textContent = "SQLite failed to load";
        throw err;
      });
    return sqlInitPromise;
  }

  function openDb(bytes) {
    const d = bytes ? new SQL.Database(bytes) : new SQL.Database();
    d.exec("PRAGMA foreign_keys = ON;");
    return d;
  }

  function seedDb(name) {
    const d = openDb();
    const seeds = getSqlData().seeds;
    if (seeds[name]) {
      d.exec(seeds[name]);
    }
    return d;
  }

  function freshDb(name = active) {
    if (dbs[name]) dbs[name].close();
    dbs[name] = seedDb(name);
    if (name === active) db = dbs[name];
  }

  function inTx(d) {
    try {
      d.exec("BEGIN; ROLLBACK;");
      return false;
    } catch (e) {
      return /within a transaction/.test(e.message);
    }
  }

  function snapshot(d) {
    const bytes = d.export();
    d.exec("PRAGMA foreign_keys = ON;");
    return bytes;
  }

  function toB64(bytes) {
    let s = "";
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }

  function fromB64(s) {
    const bin = atob(s),
      u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  }

  function saveDb(name = active) {
    const d = dbs[name];
    if (!d || inTx(d)) return;
    try {
      localStorage.setItem("ssb:db:" + name, toB64(snapshot(d)));
      saveNote = "saved in this browser";
    } catch (e) {
      try {
        localStorage.removeItem("ssb:db:" + name);
      } catch (_) {}
      saveNote = "too large to save; resets on reload";
    }
    engineLabel();
  }

  function loadSaved(name) {
    try {
      const s = localStorage.getItem("ssb:db:" + name);
      return s ? openDb(fromB64(s)) : null;
    } catch (e) {
      return null;
    }
  }

  function useDb(name, announce = false) {
    const changed = name !== active;
    active = name;
    db = dbs[name] || null;
    const dbSel = document.getElementById("sqlDbSelect");
    if (dbSel) dbSel.value = name;
    if (!db) return;
    refreshSchema();
    engineLabel();
    if (announce && changed) {
      const names = getSqlData().dbNames;
      renderResults([{ msg: "The console now uses the " + (names[name] || name) + "." }]);
    }
  }

  function engineLabel() {
    const dot = document.getElementById("sqlEngineDot");
    const lbl = document.getElementById("sqlEngineLbl");
    if (!dot || !lbl) return;
    if (!SQL || !db) {
      dot.className = "sql-dot";
      lbl.textContent = "Loading…";
      return;
    }
    try {
      const v = db.exec("SELECT sqlite_version()")[0].values[0][0];
      dot.className = "sql-dot ok";
      lbl.textContent = "SQLite " + v + (saveNote ? " · Saved" : "");
    } catch (e) {
      dot.className = "sql-dot ok";
      lbl.textContent = "SQLite active";
    }
  }

  function runSql(text, d = db) {
    const out = [];
    let it;
    try {
      it = d.iterateStatements(text);
    } catch (e) {
      out.push({ error: e.message });
      return out;
    }
    while (true) {
      let stmt,
        sqlText = "";
      const t0 = performance.now();
      try {
        const nx = it.next();
        if (nx.done) break;
        stmt = nx.value;
        sqlText = stmt.getSQL();
        const cols = stmt.getColumnNames();
        const rows = [];
        while (stmt.step()) rows.push(stmt.get());
        const ms = performance.now() - t0;
        if (cols.length) out.push({ sql: sqlText, cols, rows, ms });
        else {
          const verb = (sqlText.trim().match(/^\w+/) || [""])[0].toUpperCase();
          const changed = /^(INSERT|UPDATE|DELETE|REPLACE)$/.test(verb) ? d.getRowsModified() : null;
          out.push({
            sql: sqlText,
            msg: changed != null ? `${changed} row${changed === 1 ? "" : "s"} affected` : "Done",
            ms,
          });
        }
      } catch (e) {
        let hint = "";
        if (/within a transaction/.test(e.message))
          hint = "\nA transaction is still open from an earlier run. Run ROLLBACK; or press Reset database.";
        if (/no such table: big_orders/.test(e.message))
          hint = '\nBuild it first: open "Query analysis on a large table" and run Step 1.';
        else if (/no such table: (customers|staging_|orders_archive|salary_audit)/.test(e.message) && active === "guide")
          hint = "\nThis table is in the Workbook database. Pick it in the console's database menu.";
        out.push({ sql: sqlText || (it.getRemainingSQL ? it.getRemainingSQL() : ""), error: e.message + hint });
        break;
      }
    }
    return out;
  }

  function cell(v) {
    if (v === null || v === undefined) return '<td class="nul">NULL</td>';
    if (typeof v === "number") return '<td class="num">' + (Number.isInteger(v) ? v : +v.toFixed(6)) + "</td>";
    if (v instanceof Uint8Array) return '<td class="nul">[blob ' + v.length + " bytes]</td>";
    return "<td>" + esc(v) + "</td>";
  }

  function tableHtml(cols, rows, max = 500) {
    const shown = rows.slice(0, max);
    let h =
      '<div class="tbl-wrap"><table class="t"><thead><tr>' +
      cols.map((c) => "<th>" + esc(c) + "</th>").join("") +
      "</tr></thead><tbody>";
    h += shown.map((r) => "<tr>" + r.map(cell).join("") + "</tr>").join("");
    if (!rows.length) h += '<tr><td colspan="' + cols.length + '" class="nul">No rows</td></tr>';
    return h + "</tbody></table></div>" + (rows.length > max ? `<p class="empty">Showing ${max} of ${rows.length} rows.</p>` : "");
  }

  function short(s) {
    s = s.replace(/\s+/g, " ").trim();
    return s.length > 70 ? s.slice(0, 70) + "…" : s;
  }

  function renderResults(list) {
    const box = document.getElementById("sqlResults");
    if (!box) return;
    if (!list.length) {
      box.innerHTML = '<p class="empty">Nothing to run. Type a query above.</p>';
      return;
    }
    box.innerHTML = list
      .map((r, i) => {
        const head = `<div class="res-h"><span>#${i + 1}</span>${r.sql ? "<code>" + esc(short(r.sql)) + "</code>" : ""}${
          r.ms != null ? "<span>" + r.ms.toFixed(r.ms < 10 ? 2 : 0) + " ms</span>" : ""
        }${r.rows ? "<span>" + r.rows.length + " row" + (r.rows.length === 1 ? "" : "s") + "</span>" : ""}</div>`;
        if (r.error) return `<div class="res">${head}<div class="msg err">Error: ${esc(r.error)}</div></div>`;
        if (r.msg) return `<div class="res">${head}<div class="msg">${esc(r.msg)}</div></div>`;
        return `<div class="res">${head}${tableHtml(r.cols, r.rows)}</div>`;
      })
      .join("");
    box.scrollTop = 0;
  }

  function refreshSchema() {
    if (!db) return;
    const box = document.getElementById("sqlSchema");
    if (!box) return;
    try {
      const res = db.exec(
        "SELECT name, type FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY type, rowid"
      );
      const items = res.length ? res[0].values : [];
      box.innerHTML =
        "<span>Tables:</span>" +
        items
          .map(
            ([n, t]) =>
              `<button class="chip${t === "view" ? " view" : ""}" data-table="${esc(n)}" title="${t}: click to preview">${esc(n)}</button>`
          )
          .join("");
    } catch (e) {}
  }

  function evalOn(snap, sql, check) {
    const d = openDb(snap);
    try {
      let res = runSql(sql, d),
        err = res.find((r) => r.error);
      if (err) return { error: err.error };
      if (check) {
        res = runSql(check, d);
        err = res.find((r) => r.error);
        if (err) return { error: err.error };
      }
      const tabs = res.filter((r) => r.rows);
      return tabs.length
        ? tabs[tabs.length - 1]
        : { error: "Nothing to compare: end your answer with a SELECT that shows the result." };
    } finally {
      d.close();
    }
  }

  const normVal = (v) => (v == null ? "∅" : typeof v === "number" ? String(+v.toFixed(4)) : String(v));

  function compareResults(exp, got, ordered) {
    let a = exp.rows.map((r) => r.map(normVal).join("\u0001")),
      b = got.rows.map((r) => r.map(normVal).join("\u0001"));
    if (exp.cols.length !== got.cols.length)
      return `Expected ${exp.cols.length} column${exp.cols.length === 1 ? "" : "s"} (${exp.cols.join(", ")}), but your result has ${got.cols.length}.`;
    if (a.length !== b.length)
      return `Expected ${a.length} row${a.length === 1 ? "" : "s"}, but your result has ${b.length}.`;
    const sa = a.slice().sort(),
      sb = b.slice().sort();
    if (!sa.every((x, i) => x === sb[i])) return "Same number of rows, but some values are different.";
    if (ordered && !a.every((x, i) => x === b[i])) return "The right rows, but in a different order. Check your ORDER BY.";
    return "";
  }

  function checkPractice(k, topic) {
    const data = getSqlData();
    const p = (data.practice[topic.id] || [])[k];
    if (!p) return;
    const card = document.getElementById("pr-" + k);
    if (!card) return;
    const box = card.querySelector(".pres");
    const name = topic.track.data || "guide";
    const d = dbs[name];
    if (!d) {
      box.innerHTML = '<div class="msg no">The database is still loading.</div>';
      return;
    }
    const ta = document.getElementById("sqlQuery");
    const sel = ta.value.slice(ta.selectionStart, ta.selectionEnd);
    const mine = sel.trim() ? sel : ta.value;
    if (!mine.replace(/--[^\n]*/g, "").trim()) {
      box.innerHTML = '<div class="msg no">The console is empty. Write your answer there, then press Check my answer.</div>';
      return;
    }
    if (inTx(d)) {
      box.innerHTML = '<div class="msg no">A transaction is still open in the console. Run COMMIT; or ROLLBACK; first.</div>';
      return;
    }
    const snap = snapshot(d);
    const exp = evalOn(snap, p.sol, p.check),
      got = evalOn(snap, mine, p.check);
    if (exp.error) {
      box.innerHTML = '<div class="msg no">' + esc("This question can't be checked right now: " + exp.error) + "</div>";
      return;
    }
    if (got.error) {
      box.innerHTML = '<div class="msg err">' + esc("Your SQL stopped with an error: " + got.error) + "</div>";
      return;
    }
    const problem = compareResults(exp, got, p.ordered);
    const names = data.dbNames;
    renderResults([{ sql: "Your answer, checked on a copy of the " + (names[name] || name), cols: got.cols, rows: got.rows }]);
    if (!problem) {
      L3D.sqlBench.solved.add(topic.id + ":" + k);
      store.set("solved", [...L3D.sqlBench.solved]);
      card.classList.add("solved");
      if (!card.querySelector(".ok-badge"))
        card.querySelector(".q").insertAdjacentHTML("beforeend", '<span class="ok-badge">✓ Solved</span>');
      const prog = document.getElementById("lvprog");
      if (prog) prog.textContent = practiceProgress(topic.id);
      box.innerHTML = `<div class="msg">Correct! Your result matches the expected ${exp.rows.length} row${exp.rows.length === 1 ? "" : "s"}.${
        p.check ? " (Checked with: " + esc(short(p.check)) + ")" : ""
      }</div>`;
    } else {
      box.innerHTML = `<div class="msg no">Not yet. ${esc(problem)}</div><details><summary>Show the expected result</summary>${tableHtml(
        exp.cols,
        exp.rows
      )}</details>`;
    }
  }

  const LV_ORDER = ["easy", "intermediate", "advanced", "hard"];
  const LV_NAME = { easy: "Easy", intermediate: "Intermediate", advanced: "Advanced", hard: "Hard" };

  function practiceProgress(id) {
    const data = getSqlData();
    const P = data.practice[id] || [];
    const total = P.filter((p) => !p.answer).length;
    const got = P.filter((p, k) => !p.answer && L3D.sqlBench.solved.has(id + ":" + k)).length;
    return got + " of " + total + " solved";
  }

  function applyLevelFilter(filter) {
    document.querySelectorAll(".lvbtn").forEach((b) => b.classList.toggle("on", b.dataset.lv === filter));
    document.querySelectorAll(".practice[data-level]").forEach((c) => {
      c.hidden = filter !== "all" && c.dataset.level !== filter;
    });
  }

  const CODE_CACHE = {};
  function makeCodeBlock(code, label, runnable) {
    const id = "c" + Math.random().toString(36).slice(2, 8);
    CODE_CACHE[id] = code;
    return `<div class="code"><div class="bar"><span>${esc(label || "SQL")}</span><span class="grow"></span>${
      runnable ? `<button class="btn primary" data-run="${id}">Run</button>` : ""
    }<button class="btn" data-copy="${id}">Copy</button></div><pre id="${id}">${hl(code)}</pre></div>`;
  }

  function fillSamples() {
    const box = document.getElementById("sampleData");
    if (!box) return;
    if (!dbs.guide) {
      box.innerHTML = '<p class="empty">Loading the database…</p>';
      return;
    }
    box.innerHTML = ["departments", "employees", "orders"]
      .map((n) => {
        try {
          const r = dbs.guide.exec("SELECT * FROM " + n);
          return (
            `<h3 style="margin-top:16px"><code>${n}</code></h3>` +
            (r.length
              ? tableHtml(r[0].columns, r[0].values)
              : '<p class="empty">Empty (did you delete the rows? Press Reset database).</p>')
          );
        } catch (e) {
          return `<p class="empty">${n}: ${esc(e.message)}</p>`;
        }
      })
      .join("");
  }

  function setEditor(text) {
    const ta = document.getElementById("sqlQuery");
    const pre = document.getElementById("sqlHl");
    if (!ta || !pre) return;
    ta.value = text;
    pre.innerHTML = hl(ta.value) + "\n";
    store.set("draft", ta.value);
  }

  function runEditor() {
    if (!db) {
      renderResults([{ error: "The database is still loading. Try again in a moment." }]);
      return;
    }
    const ta = document.getElementById("sqlQuery");
    if (!ta) return;
    const sel = ta.value.slice(ta.selectionStart, ta.selectionEnd);
    const text = sel.trim() ? sel : ta.value;
    renderResults(runSql(text));
    refreshSchema();
    saveDb();
  }

  // Workbench Public Object
  L3D.sqlBench = {
    done: new Set(store.get("done", [])),
    solved: new Set(store.get("solved", [])),
    currentTopic: null,

    isSqlTopic(id) {
      if (!id) return false;
      const cleanId = id.replace(/^sql\//, "");
      const data = getSqlData();
      return (data.flat || []).some((t) => t.id === cleanId || t.id === id);
    },

    getTopic(id) {
      const cleanId = (id || "").replace(/^sql\//, "");
      const data = getSqlData();
      return (data.flat || []).find((t) => t.id === cleanId || t.id === id) || (data.flat && data.flat[0]);
    },

    setDone(id, isDone) {
      const cleanId = id.replace(/^sql\//, "");
      isDone ? this.done.add(cleanId) : this.done.delete(cleanId);
      store.set("done", [...this.done]);
      if (typeof L3D.renderSidebar === "function") L3D.renderSidebar();
    },

    renderTopic(topicId, containerEl) {
      const t = this.getTopic(topicId);
      if (!t) return;
      this.currentTopic = t;
      document.title = `${t.title} · SQL Study Bench · Learn 3D Math`;

      // Mount workbench structure if not already mounted
      let wb = document.getElementById("sqlWorkbench");
      if (!wb || !wb.isConnected) {
        containerEl.innerHTML = `
          <div class="sql-workbench" id="sqlWorkbench">
            <article class="sql-lesson" id="sqlLesson">
              <div class="sql-lesson-in" id="sqlLessonIn"></div>
            </article>
            <section class="sql-console" id="sqlConsole" aria-label="SQL console">
              <div class="sql-c-head">
                <div class="sql-c-left">
                  <span class="sql-c-title">SQL Console</span>
                  <select id="sqlDbSelect" class="sql-dbsel" title="Database to run queries against">
                    <option value="guide">Guide database</option>
                    <option value="workbook">Workbook database</option>
                  </select>
                  <div class="sql-engine" id="sqlEngine" title="SQLite database engine status">
                    <i class="sql-dot" id="sqlEngineDot"></i>
                    <span class="lbl" id="sqlEngineLbl">Loading…</span>
                  </div>
                </div>
                <div class="sql-c-actions">
                  <button class="sql-btn primary" id="sqlRunBtn" title="Run query (Ctrl+Enter)">▶ Run<span class="sql-kbd">Ctrl+↵</span></button>
                  <button class="sql-btn" id="sqlClearBtn" title="Clear SQL editor">Clear</button>
                  <button class="sql-btn" id="sqlResetBtn" title="Reset sample database to original state">Reset DB</button>
                  <button class="sql-btn" id="sqlMinBtn" title="Minimize console for full reading space (Ctrl+J)">⊟ Minimize</button>
                  <button class="sql-btn" id="sqlWideBtn" title="Toggle full-width console">⤢ Expand</button>
                </div>
              </div>
              <div class="sql-schema" id="sqlSchema"><span>Tables:</span></div>
              <div class="sql-editor" id="sqlEditorBox">
                <pre id="sqlHl" aria-hidden="true"></pre>
                <textarea id="sqlQuery" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="SQL query"></textarea>
              </div>
              <div class="sql-resizer" id="sqlResizer" title="Drag to resize"></div>
              <div class="sql-results" id="sqlResults"></div>
            </section>
            <button type="button" class="sql-floating-open-btn" id="sqlFloatingOpenBtn" title="Open SQL Console (Ctrl+J)">
              <span>🧪 Open SQL Console</span>
              <span class="sql-kbd">Ctrl+J</span>
            </button>
          </div>
        `;
        this.wireConsoleEvents();
      }

      // Build Lesson Content
      const data = getSqlData();
      const flat = data.flat || [];
      const i = flat.indexOf(t);
      const prev = flat[i - 1];
      const next = flat[i + 1];
      const pillClass = t.track.level === "Advanced" ? " adv" : t.track.level === "Workbook" ? " wb" : "";

      let h = `<div class="eyebrow"><span class="pill${pillClass}">${esc(t.track.level)}</span><span>${esc(
        t.track.name
      )} · ${esc(t.part)} · runs on the ${esc(data.dbNames[t.track.data] || t.track.data)}</span></div><h1>${esc(t.title)}</h1>`;

      if (t.plain) h += `<div class="box plain"><b>In plain words</b><p>${t.plain}</p></div>`;
      if (t.think) h += `<div class="box think"><b>Think of it like this</b><p>${t.think}</p></div>`;
      if (t.syntax) h += "<h2>Syntax</h2>" + makeCodeBlock(t.syntax, "Syntax", false);
      if (t.body) h += t.body;

      if (t.examples && t.examples.length) {
        h += "<h2>Examples you can run</h2>";
        t.examples.forEach((ex) => {
          h += `<div class="ex"><h3>${esc(ex.t)}</h3>${makeCodeBlock(ex.sql, "SQLite", ex.run !== false)}${
            ex.expect ? `<p class="expect"><b>Expect:</b> ${ex.expect}</p>` : ""
          }</div>`;
        });
      }

      if (t.dialects && t.dialects.length) {
        h +=
          '<h2>In other databases</h2><p class="expect" style="color:var(--muted)">For reading and copying. The console here runs SQLite.</p><div class="tabs" role="tablist">' +
          t.dialects.map((d, k) => `<button role="tab" data-tab="${k}" class="${k ? "" : "on"}">${esc(d.db)}</button>`).join("") +
          '</div><div id="dialectBox">' +
          makeCodeBlock(t.dialects[0].code, t.dialects[0].db, false) +
          "</div>";
      }

      (t.warn || []).forEach((w) => {
        h += `<div class="box warn"><b>What goes wrong</b><p>${w}</p></div>`;
      });
      (t.tips || []).forEach((w) => {
        h += `<div class="box tip"><b>Tip</b><p>${w}</p></div>`;
      });

      if (t.bugs) {
        t.bugs.forEach((b, k) => {
          h += `<details class="bug"><summary>Bug ${k + 1}: ${esc(b.t)}</summary>${makeCodeBlock(
            b.sql,
            "Find the problem",
            b.run !== false && /^\s*(SELECT|--)/.test(b.sql) && !/@|cmd\.|foreach|customers/.test(b.sql)
          )}<div class="ans"><b>Answer.</b> ${b.a}</div></details>`;
        });
      }

      const P = data.practice[t.id];
      if (P) {
        let lvFilter = store.get("lv", "all");
        h +=
          "<h2>Try it yourself</h2><p>Write your answer in the SQL console, then press <b>Check my answer</b>. Checking runs your SQL on a copy of the database, so it never changes your data. Column names don't matter; the values do.</p>";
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
          `<span class="lvprog" id="lvprog">${practiceProgress(t.id)}</span></div>`;
        const order = P.map((p, k) => ({ p, k })).sort(
          (a, b) => LV_ORDER.indexOf(a.p.lv) - LV_ORDER.indexOf(b.p.lv) || a.k - b.k
        );
        order.forEach(({ p, k }, n) => {
          const ok = this.solved.has(t.id + ":" + k);
          const lvTag = `<span class="lv lv-${p.lv}">${LV_NAME[p.lv]}</span>`;
          const hide = lvFilter !== "all" && lvFilter !== p.lv ? " hidden" : "";
          if (p.answer) {
            h += `<div class="practice" id="pr-${k}" data-level="${p.lv}"${hide}><div class="q"><b>Q${
              n + 1
            }</b><p>${lvTag} <span class="think-tag">Think about it</span><br>${p.q}</p></div><details><summary>Show the answer</summary><p>${
              p.answer
            }</p></details></div>`;
            return;
          }
          h +=
            `<div class="practice${ok ? " solved" : ""}" id="pr-${k}" data-level="${p.lv}"${hide}><div class="q"><b>Q${
              n + 1
            }</b><p>${lvTag} ${p.q}</p>${ok ? '<span class="ok-badge">✓ Solved</span>' : ""}</div>` +
            `<div class="acts"><button class="btn" data-pstart="${k}">Start in console</button><button class="btn primary" data-pcheck="${k}">Check my answer</button></div>` +
            (p.hint ? `<details><summary>Hint</summary><p>${p.hint}</p></details>` : "") +
            `<details><summary>Show the solution</summary>${makeCodeBlock(
              p.sol + (p.check ? "\n\n-- checked with:\n" + p.check : ""),
              "Solution",
              true
            )}</details><div class="pres"></div></div>`;
        });
      }

      h += `<label class="markdone"><input type="checkbox" id="sqlDoneBox" ${
        this.done.has(t.id) ? "checked" : ""
      }> I've finished this topic</label>`;
      h += `<nav class="pager">${
        prev ? `<a href="#/${prev.id}"><small>Previous</small>${esc(prev.title)}</a>` : "<span></span>"
      }${next ? `<a href="#/${next.id}" style="text-align:right"><small>Next</small>${esc(next.title)}</a>` : ""}</nav>`;

      const lessonIn = document.getElementById("sqlLessonIn");
      if (lessonIn) {
        lessonIn.innerHTML = h;
        // Dialect tabs
        if (t.dialects) {
          lessonIn.querySelectorAll("[data-tab]").forEach((btn) => {
            btn.onclick = () => {
              lessonIn.querySelectorAll("[data-tab]").forEach((x) => x.classList.toggle("on", x === btn));
              const d = t.dialects[+btn.dataset.tab];
              const dBox = document.getElementById("dialectBox");
              if (dBox) dBox.innerHTML = makeCodeBlock(d.code, d.db, false);
            };
          });
        }
        // Done checkbox
        const doneBox = document.getElementById("sqlDoneBox");
        if (doneBox) {
          doneBox.onchange = (e) => {
            this.setDone(t.id, e.target.checked);
          };
        }
      }

      // Initialize SQLite if needed, then switch database
      initEngine().then(() => {
        useDb(t.track.data || "guide", false);
        if (t.id === "start") fillSamples();
      });

      // Scroll lesson to top
      const lesson = document.getElementById("sqlLesson");
      if (lesson) lesson.scrollTop = 0;
    },

    wireConsoleEvents() {
      const runBtn = document.getElementById("sqlRunBtn");
      const clearBtn = document.getElementById("sqlClearBtn");
      const resetBtn = document.getElementById("sqlResetBtn");
      const wideBtn = document.getElementById("sqlWideBtn");
      const dbSelect = document.getElementById("sqlDbSelect");
      const ta = document.getElementById("sqlQuery");
      const pre = document.getElementById("sqlHl");

      if (runBtn) runBtn.onclick = runEditor;
      if (clearBtn) {
        clearBtn.onclick = () => {
          setEditor("");
          if (ta) ta.focus();
        };
      }
      if (resetBtn) {
        resetBtn.onclick = () => {
          if (!SQL) return;
          freshDb();
          refreshSchema();
          saveDb();
          const t = this.currentTopic;
          if (t && t.id === "start") fillSamples();
          const names = getSqlData().dbNames;
          renderResults([{ msg: "The " + (names[active] || active) + " is back to its original tables and rows." }]);
        };
      }
      const minBtn = document.getElementById("sqlMinBtn");
      const floatingBtn = document.getElementById("sqlFloatingOpenBtn");

      const toggleConsole = (forceOpen) => {
        const wb = document.getElementById("sqlWorkbench");
        if (!wb) return;
        if (forceOpen === true) {
          wb.classList.remove("console-minimized");
          store.set("consoleMinimized", false);
        } else if (forceOpen === false) {
          wb.classList.add("console-minimized");
          store.set("consoleMinimized", true);
        } else {
          const isMin = wb.classList.toggle("console-minimized");
          store.set("consoleMinimized", isMin);
        }
      };

      if (minBtn) minBtn.onclick = () => toggleConsole(false);
      if (floatingBtn) floatingBtn.onclick = () => toggleConsole(true);

      if (store.get("consoleMinimized", false)) {
        const wb = document.getElementById("sqlWorkbench");
        if (wb) wb.classList.add("console-minimized");
      }

      window.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && (e.key === "j" || e.key === "J")) {
          const wb = document.getElementById("sqlWorkbench");
          if (wb && wb.isConnected) {
            e.preventDefault();
            toggleConsole();
          }
        }
      });

      if (wideBtn) {
        wideBtn.onclick = () => {
          const wb = document.getElementById("sqlWorkbench");
          if (!wb) return;
          const w = wb.classList.toggle("wide");
          wideBtn.textContent = w ? "⤡ Show Lesson" : "⤢ Expand";
        };
      }
      if (dbSelect) {
        dbSelect.addEventListener("change", (e) => useDb(e.target.value, true));
      }

      if (ta && pre) {
        const paint = () => {
          pre.innerHTML = hl(ta.value) + "\n";
          pre.scrollTop = ta.scrollTop;
          pre.scrollLeft = ta.scrollLeft;
          store.set("draft", ta.value);
        };
        ta.addEventListener("input", paint);
        ta.addEventListener("scroll", () => {
          pre.scrollTop = ta.scrollTop;
          pre.scrollLeft = ta.scrollLeft;
        });
        ta.addEventListener("keydown", (e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            runEditor();
            return;
          }
          if (e.key === "Tab" && !e.shiftKey) {
            e.preventDefault();
            document.execCommand("insertText", false, "  ") ||
              (ta.setRangeText("  ", ta.selectionStart, ta.selectionEnd, "end"), paint());
          }
        });

        // Set initial draft
        setEditor(
          store.get("draft", null) ||
            "-- Type any SQL here and press Ctrl+Enter.\n-- Select part of the text to run only that part.\nSELECT e.name, d.dept_name, e.salary\nFROM employees e\nLEFT JOIN departments d ON d.dept_id = e.dept_id\nORDER BY e.salary DESC;"
        );
      }

      // Initial results placeholder
      const resBox = document.getElementById("sqlResults");
      if (resBox && !resBox.innerHTML.trim()) {
        resBox.innerHTML =
          '<div class="empty"><p>Results appear here.</p><ul><li>Press <b>Run</b> on any example in the lesson, or write your own query above.</li><li>Click a table name above the editor to preview it.</li><li>Tables are saved in this browser after every run. <b>Reset</b> restores the original rows.</li><li>Practice questions automatically check your answer with SQLite.</li></ul></div>';
      }

      // Resizer
      const r = document.getElementById("sqlResizer");
      const box = document.getElementById("sqlEditorBox");
      if (r && box) {
        let y0 = 0,
          h0 = 0;
        const move = (e) => {
          box.style.height = Math.max(120, h0 + e.clientY - y0) + "px";
        };
        const up = () => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
        };
        r.addEventListener("pointerdown", (e) => {
          y0 = e.clientY;
          h0 = box.offsetHeight;
          window.addEventListener("pointermove", move);
          window.addEventListener("pointerup", up);
        });
      }

      // Schema chip clicks
      const schemaBox = document.getElementById("sqlSchema");
      if (schemaBox) {
        schemaBox.addEventListener("click", (e) => {
          const b = e.target.closest("[data-table]");
          if (!b) return;
          setEditor("SELECT * FROM " + b.dataset.table + " LIMIT 50;");
          runEditor();
        });
      }

      // Lesson delegated clicks (Run example, Check practice, Start practice, Copy, Level filter)
      const lessonIn = document.getElementById("sqlLessonIn");
      if (lessonIn) {
        lessonIn.addEventListener("click", (e) => {
          const runBtn = e.target.closest("[data-run]");
          if (runBtn) {
            const code = CODE_CACHE[runBtn.dataset.run];
            if (code) {
              toggleConsole(true);
              setEditor(code);
              runEditor();
              if (window.innerWidth <= 1180) {
                const con = document.getElementById("sqlConsole");
                if (con) con.scrollIntoView({ behavior: "smooth", block: "start" });
              }
            }
            return;
          }
          const ps = e.target.closest("[data-pstart]");
          if (ps) {
            toggleConsole(true);
            const k = +ps.dataset.pstart;
            const data = getSqlData();
            const p = (data.practice[this.currentTopic.id] || [])[k];
            if (p) {
              const q = (new DOMParser().parseFromString(p.q, "text/html").body.textContent || "").replace(/\s+/g, " ");
              const labelEl = document.querySelector("#pr-" + k + " .q > b");
              const label = labelEl ? labelEl.textContent : "Question";
              setEditor(
                "-- " +
                  label +
                  " (" +
                  LV_NAME[p.lv] +
                  "): " +
                  q +
                  '\n-- Write your answer below, then press "Check my answer".\n\n'
              );
              if (ta) {
                ta.focus();
                ta.selectionStart = ta.selectionEnd = ta.value.length;
              }
              if (window.innerWidth <= 1180) {
                const con = document.getElementById("sqlConsole");
                if (con) con.scrollIntoView({ behavior: "smooth", block: "start" });
              }
            }
            return;
          }
          const lb = e.target.closest(".lvbtn");
          if (lb) {
            const filter = lb.dataset.lv;
            store.set("lv", filter);
            applyLevelFilter(filter);
            return;
          }
          const pc = e.target.closest("[data-pcheck]");
          if (pc) {
            checkPractice(+pc.dataset.pcheck, this.currentTopic);
            return;
          }
          const cp = e.target.closest("[data-copy]");
          if (cp) {
            const txt = CODE_CACHE[cp.dataset.copy];
            if (txt) {
              navigator.clipboard
                .writeText(txt)
                .then(() => {
                  cp.textContent = "Copied ✓";
                  setTimeout(() => (cp.textContent = "Copy"), 1200);
                })
                .catch(() => {
                  setEditor(txt);
                  cp.textContent = "In editor";
                });
            }
          }
        });
      }
    },
  };
})();
