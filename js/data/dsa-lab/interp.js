/* ------------------------------------------------------------------ */
/* A small C++ interpreter for data-structure code.                    */
/* It runs a teaching subset of C++ and records a snapshot of the whole */
/* program state before every statement, so each step can be drawn.   */
/* ------------------------------------------------------------------ */
class CppError extends Error {
  constructor(msg, line, kind = 'runtime') { super(msg); this.line = line; this.kind = kind; }
}

/* ---------------- Lexer ---------------- */
const OPS = ['<<=', '>>=', '...', '->', '++', '--', '<<', '>>', '<=', '>=', '==', '!=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '::'];
const unesc = c => ({ n: '\n', t: '\t', '0': '\0', '\\': '\\', "'": "'", '"': '"', r: '\r' })[c] ?? c;
function lex(src) {
  const toks = [];
  let i = 0, line = 1, lineStart = true;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === '\n') { line++; i++; lineStart = true; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; }
      i += 2; continue;
    }
    if (c === '#' && lineStart) { while (i < n && src[i] !== '\n') i++; continue; }
    lineStart = false;
    if (/[A-Za-z_]/.test(c)) {
      let j = i; while (j < n && /\w/.test(src[j])) j++;
      toks.push({ t: 'id', v: src.slice(i, j), line }); i = j; continue;
    }
    if (/\d/.test(c) || (c === '.' && /\d/.test(src[i + 1] || ''))) {
      let j = i, isF = false;
      if (c === '0' && /[xX]/.test(src[i + 1])) { j += 2; while (/[0-9a-fA-F']/.test(src[j] || '')) j++; }
      else {
        while (/[\d']/.test(src[j] || '')) j++;
        if (src[j] === '.') { isF = true; j++; while (/\d/.test(src[j] || '')) j++; }
        if (/[eE]/.test(src[j] || '')) { isF = true; j++; if (/[+-]/.test(src[j])) j++; while (/\d/.test(src[j] || '')) j++; }
      }
      const txt = src.slice(i, j).replace(/'/g, '');
      let suf = ''; while (/[uUlLfF]/.test(src[j] || '')) suf += src[j++];
      if (/f/i.test(suf) && !/^0x/i.test(txt)) isF = true;
      toks.push({ t: 'num', v: Number(txt), f: isF, line }); i = j; continue;
    }
    if (c === '"') {
      let j = i + 1, s = '';
      while (j < n && src[j] !== '"') {
        if (src[j] === '\n') throw new CppError('This text is missing its closing " quote.', line, 'syntax');
        if (src[j] === '\\') { s += unesc(src[j + 1]); j += 2; } else s += src[j++];
      }
      toks.push({ t: 'str', v: s, line }); i = j + 1; continue;
    }
    if (c === "'") {
      let j = i + 1, s;
      if (src[j] === '\\') { s = unesc(src[j + 1]); j += 2; } else s = src[j++];
      if (src[j] !== "'") throw new CppError("A character literal holds one character, like 'a'. Use \"double quotes\" for text.", line, 'syntax');
      toks.push({ t: 'chr', v: (s || '\0').charCodeAt(0), line }); i = j + 1; continue;
    }
    const op = OPS.find(o => src.startsWith(o, i)) || c;
    toks.push({ t: 'op', v: op, line }); i += op.length;
  }
  toks.push({ t: 'eof', v: '', line });
  return toks;
}

/* ---------------- Parser ---------------- */
const PRIM_WORDS = new Set(['int', 'long', 'short', 'unsigned', 'signed', 'double', 'float', 'bool', 'char', 'void', 'auto', 'size_t', 'string', 'int64_t', 'int32_t', 'uint64_t', 'uint32_t', 'int16_t', 'int8_t', 'uint16_t', 'uint8_t']);
const TEMPL = new Set(['vector', 'stack', 'queue', 'deque', 'priority_queue', 'map', 'unordered_map', 'set', 'unordered_set', 'multiset', 'pair', 'greater', 'less', 'array', 'function']);
const QUALS = new Set(['const', 'static', 'constexpr', 'inline', 'volatile', 'mutable', 'typename', 'struct', 'class']);
function primName(words) {
  if (words.includes('double') || words.includes('float')) return 'double';
  if (words.includes('char')) return 'char';
  if (words.includes('bool')) return 'bool';
  if (words.includes('void')) return 'void';
  if (words.includes('auto')) return 'auto';
  if (words.includes('string')) return 'string';
  // unsigned and fixed-width unsigned types are kept as wide signed numbers so bit tricks stay non-negative
  if (words.filter(w => w === 'long').length >= 2 || words.some(w => /64|size_t|unsigned|uint/.test(w))) return 'long long';
  return 'int';
}
const T = (name, args = [], ptr = 0, ref = false) => ({ name, args, ptr, ref });

class Parser {
  constructor(toks) {
    this.toks = toks; this.p = 0;
    this.structs = new Set(); this.aliases = new Map();
    for (let i = 0; i < toks.length - 1; i++)
      if (toks[i].t === 'id' && (toks[i].v === 'struct' || toks[i].v === 'class') && toks[i + 1].t === 'id') this.structs.add(toks[i + 1].v);
  }
  get tk() { return this.toks[this.p]; }
  peek(k = 1) { return this.toks[Math.min(this.p + k, this.toks.length - 1)]; }
  is(v) { const t = this.tk; return (t.t === 'op' || t.t === 'id') && t.v === v; }
  eat(v) { if (this.is(v)) { this.p++; return true; } return false; }
  err(m, t = this.tk) { return new CppError(m, t.line, 'syntax'); }
  expect(v) {
    if (this.is(v)) return this.toks[this.p++];
    if (v === '>' && this.is('>>')) { const t = this.tk; this.toks.splice(this.p, 1, { t: 'op', v: '>', line: t.line }, { t: 'op', v: '>', line: t.line }); return this.toks[this.p++]; }
    const what = this.tk.t === 'eof' ? 'the end of the code' : `'${this.tk.v}'`;
    throw this.err(`Expected '${v}' here, but found ${what}.`);
  }
  name() { if (this.tk.t !== 'id') throw this.err(`Expected a name here, but found '${this.tk.v}'.`); return this.toks[this.p++].v; }

  /* Types. With soft = true, returns null (and moves nothing) when no type starts here. */
  parseType(soft = false) {
    const start = this.p;
    const fail = m => { if (soft) { this.p = start; return null; } throw this.err(m || `Expected a type here, but found '${this.tk.v}'.`); };
    let isConst = false;
    while (this.tk.t === 'id' && QUALS.has(this.tk.v)) { if (this.tk.v === 'const' || this.tk.v === 'constexpr') isConst = true; this.p++; }
    if (this.is('std') && this.peek().v === '::') this.p += 2;
    if (this.tk.t !== 'id') return fail();
    let ty;
    const words = [];
    while (this.tk.t === 'id' && PRIM_WORDS.has(this.tk.v)) words.push(this.toks[this.p++].v);
    if (words.length) ty = T(primName(words));
    else if (this.aliases.has(this.tk.v)) { this.p++; ty = JSON.parse(JSON.stringify(this.aliases.get(this.toks[this.p - 1].v))); }
    else if (TEMPL.has(this.tk.v) || this.structs.has(this.tk.v)) {
      const nm = this.toks[this.p++].v;
      ty = T(nm);
      if (TEMPL.has(nm)) {
        if (!this.is('<')) return fail(`'${nm}' needs its element type in angle brackets, like ${nm}<int>.`);
        this.p++;
        if (nm === 'function') { // function<int(int)>: keep only the shape
          let depth = 1; while (depth && this.tk.t !== 'eof') { if (this.is('<')) depth++; if (this.is('>')) depth--; if (this.is('>>')) { depth -= 2; } this.p++; }
          if (depth < 0) { this.p--; this.toks.splice(this.p, 1, { t: 'op', v: '>', line: this.tk.line }); this.p++; }
        } else {
          do {
            if (this.tk.t === 'num') { ty.args.push(T('#' + this.toks[this.p++].v)); continue; }
            const a = this.parseType(soft);
            if (!a) return fail();
            ty.args.push(a);
          } while (this.eat(','));
          if (soft && !(this.is('>') || this.is('>>'))) return fail();
          this.expect('>');
        }
      }
    } else return fail();
    while (this.eat('const')) isConst = true;
    while (this.is('*')) { this.p++; ty.ptr++; while (this.eat('const')); }
    if (this.is('&') || this.is('&&')) { this.p++; ty.ref = true; }
    if (isConst) ty.isConst = true;
    return ty;
  }
  /* Does a declaration start here? (type followed by a name, or auto [a, b]) */
  declStarts() {
    const save = this.p;
    const ty = this.parseType(true);
    let ok = false;
    if (ty) ok = this.tk.t === 'id' && !OPS.includes(this.tk.v) || (ty.name === 'auto' && this.is('['));
    this.p = save;
    return ok;
  }

  parseProgram() {
    const prog = { funcs: new Map(), structs: new Map(), globals: [] };
    while (this.tk.t !== 'eof') {
      if (this.eat(';')) continue;
      if (this.is('using')) {
        this.p++;
        if (this.eat('namespace')) { while (!this.eat(';')) { if (this.tk.t === 'eof') break; this.p++; } continue; }
        const nm = this.name(); this.expect('='); const ty = this.parseType(); this.expect(';');
        this.aliases.set(nm, ty); continue;
      }
      if (this.is('typedef')) { this.p++; const ty = this.parseType(); const nm = this.name(); this.expect(';'); this.aliases.set(nm, ty); continue; }
      if (this.is('template')) throw this.err('Templates are not supported here. Write the function for one concrete type, such as int.');
      if ((this.is('struct') || this.is('class')) && this.peek(2).v !== '*' && this.peek(2).t !== 'id') { const s = this.parseStruct(); prog.structs.set(s.name, s); continue; }
      const line = this.tk.line;
      const ty = this.parseType();
      const nameTok = this.tk;
      const nm = this.name();
      if (this.is('(') && this.looksLikeParams()) {
        const f = this.parseFunctionRest(ty, nm, line);
        if (f.body) {
          const list = prog.funcs.get(nm) || [];
          list.push(f); prog.funcs.set(nm, list);
        }
        continue;
      }
      this.p--; // back to the name
      prog.globals.push(this.parseDeclRest(ty, line));
      void nameTok;
    }
    return prog;
  }
  looksLikeParams() {
    const nx = this.peek();
    if (nx.v === ')') return true;
    const save = this.p; this.p++;
    const ok = !!this.parseType(true);
    this.p = save; return ok;
  }
  parseParams() {
    this.expect('(');
    const params = [];
    if (this.eat('void') && this.is(')')) { this.p++; return params; }
    if (!this.eat(')')) {
      do {
        const ty = this.parseType();
        const nm = this.tk.t === 'id' ? this.name() : '_' + params.length;
        while (this.eat('[')) { this.eat(']'); ty.ptr++; ty.arrParam = true; }
        let def = null;
        if (this.eat('=')) def = this.parseAssign();
        params.push({ ty, name: nm, def });
      } while (this.eat(','));
      this.expect(')');
    }
    return params;
  }
  parseFunctionRest(ret, name, line) {
    const params = this.parseParams();
    while (this.eat('const') || this.eat('override') || this.eat('noexcept'));
    if (this.eat(';')) return { name, ret, params, body: null, line };
    const body = this.parseBlock();
    return { name, ret, params, body, line };
  }
  parseStruct() {
    const kw = this.toks[this.p++].v;
    const name = this.name();
    if (this.is(':')) throw this.err('Inheritance is not supported in this visualizer. Use plain structs.');
    this.expect('{');
    const s = { name, fields: [], ctors: [], methods: new Map(), dtor: null, isClass: kw === 'class' };
    while (!this.eat('}')) {
      if (this.tk.t === 'eof') throw this.err(`The struct ${name} is missing its closing }.`);
      if (this.tk.t === 'id' && ['public', 'private', 'protected'].includes(this.tk.v) && this.peek().v === ':') { this.p += 2; continue; }
      if (this.eat(';')) continue;
      const line = this.tk.line;
      if (this.is('~')) {
        this.p++; this.name();
        const params = this.parseParams();
        if (this.eat('=')) { this.p++; this.expect(';'); continue; }
        s.dtor = { name: '~' + name, ret: T('void'), params, body: this.parseBlock(), line };
        continue;
      }
      if (this.is(name) && this.peek().v === '(') {
        this.p++;
        const params = this.parseParams();
        const inits = [];
        if (this.eat(':')) {
          do {
            const f = this.name();
            let args;
            if (this.is('{')) { this.p++; args = this.parseArgs('}'); } else { this.expect('('); args = this.parseArgs(')'); }
            inits.push({ f, args });
          } while (this.eat(','));
        }
        if (this.eat('=')) { this.p++; this.expect(';'); s.ctors.push({ name, ret: T('void'), params, inits, body: { k: 'block', body: [], line }, line }); continue; }
        s.ctors.push({ name, ret: T('void'), params, inits, body: this.parseBlock(), line });
        continue;
      }
      if (this.is('friend')) throw this.err('friend functions are not supported here.');
      const ty = this.parseType();
      let mname;
      if (this.eat('operator')) {
        let op = this.toks[this.p++].v;
        if (op === '(' ) { this.expect(')'); op = '()'; }
        if (op === '[') { this.expect(']'); op = '[]'; }
        mname = 'operator' + op;
      } else mname = this.name();
      if (this.is('(')) {
        const f = this.parseFunctionRest(ty, mname, line);
        if (f.body) { const list = s.methods.get(mname) || []; list.push(f); s.methods.set(mname, list); }
        continue;
      }
      this.p--;
      // fields: type a = 1, *b = nullptr;
      do {
        const fty = JSON.parse(JSON.stringify(ty));
        while (this.eat('*')) fty.ptr++;
        const fname = this.name();
        const dims = [];
        while (this.eat('[')) { dims.push(this.parseExpr()); this.expect(']'); }
        let init = null;
        if (this.eat('=')) init = this.parseAssign();
        else if (this.is('{')) { this.p++; init = { k: 'list', items: this.parseArgs('}'), line }; }
        s.fields.push({ name: fname, ty: fty, init, dims });
      } while (this.eat(','));
      this.expect(';');
    }
    this.eat(';');
    this.structs.add(name);
    return s;
  }

  parseBlock() {
    const line = this.expect('{').line;
    const body = [];
    while (!this.eat('}')) {
      if (this.tk.t === 'eof') throw new CppError('A { block is missing its closing }.', line, 'syntax');
      body.push(this.parseStmt());
    }
    return { k: 'block', body, line, end: this.toks[this.p - 1].line };
  }
  parseStmt() {
    const line = this.tk.line;
    if (this.is('{')) return this.parseBlock();
    if (this.eat(';')) return { k: 'empty', line };
    if (this.eat('if')) {
      this.expect('(');
      let init = null;
      if (this.declStarts()) { init = this.parseDecl(); }
      const cond = init && this.is(')') ? { k: 'id', name: init.vars[0].name, line } : this.parseExpr();
      this.expect(')');
      const then = this.parseStmt();
      const els = this.eat('else') ? this.parseStmt() : null;
      return { k: 'if', init, cond, then, els, line };
    }
    if (this.eat('while')) { this.expect('('); const cond = this.parseExpr(); this.expect(')'); return { k: 'while', cond, body: this.parseStmt(), line }; }
    if (this.eat('do')) {
      const body = this.parseStmt(); const wl = this.tk.line; this.expect('while'); this.expect('(');
      const cond = this.parseExpr(); this.expect(')'); this.expect(';');
      return { k: 'do', cond, body, line, condLine: wl };
    }
    if (this.eat('for')) {
      this.expect('(');
      const save = this.p;
      const ty = this.parseType(true);
      if (ty) {
        let names = null, nm = null;
        if (this.is('[')) { this.p++; names = []; do names.push(this.name()); while (this.eat(',')); this.expect(']'); }
        else if (this.tk.t === 'id') nm = this.name();
        if ((names || nm) && this.eat(':')) {
          const range = this.parseExpr(); this.expect(')');
          return { k: 'rangefor', ty, name: nm, names, range, body: this.parseStmt(), line };
        }
      }
      this.p = save;
      let init = null;
      if (!this.eat(';')) {
        if (this.declStarts()) init = this.parseDecl();
        else { init = { k: 'expr', e: this.parseExpr(), line }; this.expect(';'); }
      }
      const cond = this.is(';') ? null : this.parseExpr(); this.expect(';');
      const step = this.is(')') ? null : this.parseExpr(); this.expect(')');
      return { k: 'for', init, cond, step, body: this.parseStmt(), line };
    }
    if (this.eat('return')) { const e = this.is(';') ? null : this.parseExpr(); this.expect(';'); return { k: 'return', e, line }; }
    if (this.eat('break')) { this.expect(';'); return { k: 'break', line }; }
    if (this.eat('continue')) { this.expect(';'); return { k: 'continue', line }; }
    if (this.eat('switch')) {
      this.expect('('); const e = this.parseExpr(); this.expect(')'); this.expect('{');
      const cases = [];
      while (!this.eat('}')) {
        const cl = this.tk.line;
        if (this.eat('case')) { const v = this.parseTernary(); this.expect(':'); cases.push({ v, body: [], line: cl }); continue; }
        if (this.eat('default')) { this.expect(':'); cases.push({ v: null, body: [], line: cl }); continue; }
        if (!cases.length) throw this.err('Code inside a switch must come after a case label.');
        cases[cases.length - 1].body.push(this.parseStmt());
      }
      return { k: 'switch', e, cases, line };
    }
    if (this.is('struct') || this.is('class')) throw this.err('Define structs outside of functions, at the top of the file.');
    if (this.declStarts()) return this.parseDecl();
    const e = this.parseExpr(); this.expect(';');
    return { k: 'expr', e, line };
  }
  parseDecl() {
    const line = this.tk.line;
    const ty = this.parseType();
    return this.parseDeclRest(ty, line);
  }
  parseDeclRest(ty, line) {
    if (ty.name === 'auto' && this.is('[')) {
      this.p++; const names = []; do names.push(this.name()); while (this.eat(',')); this.expect(']');
      this.expect('='); const init = this.parseExpr(); this.expect(';');
      return { k: 'bind', names, init, ref: ty.ref, line };
    }
    const vars = [];
    do {
      const vty = JSON.parse(JSON.stringify(ty));
      while (this.eat('*')) vty.ptr++;
      if (this.eat('&')) vty.ref = true;
      const nameTok = this.tk;
      const name = this.name();
      const dims = [];
      while (this.eat('[')) { dims.push(this.is(']') ? null : this.parseExpr()); this.expect(']'); }
      let init = null, form = null;
      if (this.eat('=')) { init = this.parseAssign(); form = '='; }
      else if (this.is('(')) { this.p++; init = this.parseArgs(')'); form = '()'; }
      else if (this.is('{')) { this.p++; init = this.parseArgs('}'); form = '{}'; }
      vars.push({ ty: vty, name, dims, init, form, line: nameTok.line });
    } while (this.eat(','));
    this.expect(';');
    return { k: 'decl', vars, line };
  }
  parseArgs(close) {
    const args = [];
    if (this.eat(close)) return args;
    do { if (this.is(close)) break; args.push(this.parseAssign()); } while (this.eat(','));
    this.expect(close);
    return args;
  }

  /* Expressions */
  parseExpr() {
    let e = this.parseAssign();
    while (this.is(',')) { const line = this.tk.line; this.p++; e = { k: 'comma', a: e, b: this.parseAssign(), line }; }
    return e;
  }
  parseAssign() {
    const l = this.parseTernary();
    const t = this.tk;
    if (t.t === 'op' && ['=', '+=', '-=', '*=', '/=', '%=', '<<=', '>>=', '&=', '|=', '^='].includes(t.v)) {
      this.p++;
      const r = this.is('{') ? (this.p++, { k: 'list', items: this.parseArgs('}'), line: t.line }) : this.parseAssign();
      return { k: 'assign', op: t.v, l, r, line: t.line };
    }
    return l;
  }
  parseTernary() {
    const c = this.parseBin(0);
    if (this.is('?')) {
      const line = this.tk.line; this.p++;
      const a = this.parseAssign(); this.expect(':'); const b = this.parseAssign();
      return { k: 'ternary', c, a, b, line };
    }
    return c;
  }
  parseBin(level) {
    const LEVELS = [['||', 'or'], ['&&', 'and'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '<=', '>', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
    if (level >= LEVELS.length) return this.parseUnary();
    let l = this.parseBin(level + 1);
    for (;;) {
      const t = this.tk;
      if ((t.t === 'op' || (t.t === 'id' && (t.v === 'and' || t.v === 'or'))) && LEVELS[level].includes(t.v)) {
        this.p++;
        const op = t.v === 'and' ? '&&' : t.v === 'or' ? '||' : t.v;
        const r = this.parseBin(level + 1);
        l = { k: 'bin', op, l, r, line: t.line };
      } else return l;
    }
  }
  parseUnary() {
    const t = this.tk, line = t.line;
    if (t.t === 'op' && ['!', '-', '+', '~', '++', '--', '*', '&'].includes(t.v)) {
      this.p++;
      return { k: 'unary', op: t.v, e: this.parseUnary(), line };
    }
    if (this.is('not')) { this.p++; return { k: 'unary', op: '!', e: this.parseUnary(), line }; }
    if (this.eat('new')) {
      const ty = this.parseType();
      if (this.eat('[')) { const n = this.parseExpr(); this.expect(']'); let init = null; if (this.is('{') || this.is('(')) { const cl = this.is('{') ? '}' : ')'; this.p++; init = this.parseArgs(cl); } return { k: 'newarr', ty, n, init, line }; }
      let args = null;
      if (this.is('(')) { this.p++; args = this.parseArgs(')'); }
      else if (this.is('{')) { this.p++; args = this.parseArgs('}'); }
      return { k: 'new', ty, args, line };
    }
    if (this.eat('delete')) {
      let arr = false;
      if (this.is('[')) { this.p++; this.expect(']'); arr = true; }
      return { k: 'delete', e: this.parseUnary(), arr, line };
    }
    if (this.eat('sizeof')) {
      if (this.is('(')) { const save = this.p; this.p++; const ty = this.parseType(true); if (ty && this.eat(')')) return { k: 'sizeof', ty, line }; this.p = save; }
      return { k: 'sizeof', e: this.parseUnary(), line };
    }
    if (this.is('(')) { // C-style cast: (int)x
      const save = this.p; this.p++;
      const ty = this.parseType(true);
      if (ty && this.eat(')') && !this.is(';') && !this.is(')')) return { k: 'cast', ty, e: this.parseUnary(), line };
      this.p = save;
    }
    if (this.tk.t === 'id' && /^(static|reinterpret|const|dynamic)_cast$/.test(this.tk.v)) {
      this.p++; this.expect('<'); const ty = this.parseType(); this.expect('>'); this.expect('(');
      const e = this.parseExpr(); this.expect(')');
      return this.parsePostfixOps({ k: 'cast', ty, e, line });
    }
    return this.parsePostfix();
  }
  parsePostfix() { return this.parsePostfixOps(this.parsePrimary()); }
  parsePostfixOps(e) {
    for (;;) {
      const t = this.tk, line = t.line;
      if (this.is('(')) { this.p++; e = { k: 'call', f: e, args: this.parseArgs(')'), line }; }
      else if (this.is('[')) { this.p++; const i = this.parseExpr(); this.expect(']'); e = { k: 'index', a: e, i, line }; }
      else if (this.is('.')) { this.p++; e = { k: 'member', o: e, name: this.memberName(), line }; }
      else if (this.is('->')) { this.p++; e = { k: 'arrow', o: e, name: this.memberName(), line }; }
      else if (this.is('++') || this.is('--')) { this.p++; e = { k: 'post', op: t.v, e, line }; }
      else return e;
    }
  }
  memberName() {
    if (this.eat('operator')) { const op = this.toks[this.p++].v; return 'operator' + op; }
    return this.name();
  }
  parsePrimary() {
    const t = this.tk, line = t.line;
    if (t.t === 'num') { this.p++; return { k: 'num', v: t.v, f: t.f, line }; }
    if (t.t === 'str') { this.p++; let v = t.v; while (this.tk.t === 'str') v += this.toks[this.p++].v; return { k: 'str', v, line }; }
    if (t.t === 'chr') { this.p++; return { k: 'chr', v: t.v, line }; }
    if (this.is('(')) { this.p++; const e = this.parseExpr(); this.expect(')'); return e; }
    if (this.is('{')) { this.p++; return { k: 'list', items: this.parseArgs('}'), line }; }
    if (this.is('[')) return this.parseLambda();
    if (t.t !== 'id') throw this.err(t.t === 'eof' ? 'The code ends in the middle of an expression.' : `Unexpected '${t.v}' here.`);
    if (t.v === 'true' || t.v === 'false') { this.p++; return { k: 'bool', v: t.v === 'true', line }; }
    if (t.v === 'nullptr' || t.v === 'NULL') { this.p++; return { k: 'null', line }; }
    if (t.v === 'this') { this.p++; return { k: 'this', line }; }
    if (t.v === 'std' && this.peek().v === '::') { this.p += 2; return this.parsePrimary(); }
    if (t.v === 'numeric_limits') {
      this.p++; this.expect('<'); const ty = this.parseType(); this.expect('>'); this.expect('::');
      const which = this.name(); this.expect('('); this.expect(')');
      return { k: 'limit', ty, which, line };
    }
    // A type used as a value: vector<int>(5, 0), Node(3), pair<int,int>{1, 2}, string(3, 'a')
    if ((TEMPL.has(t.v) && this.peek().v === '<') || ((this.parser_isStruct(t.v) || t.v === 'string') && (this.peek().v === '(' || this.peek().v === '{'))) {
      const ty = this.parseType();
      if (TEMPL.has(ty.name) && (ty.name === 'greater' || ty.name === 'less') && this.is('(')) { this.p++; this.expect(')'); return { k: 'cmpobj', ty, line }; }
      if (TEMPL.has(ty.name) && (ty.name === 'greater' || ty.name === 'less') && this.is('{')) { this.p++; this.expect('}'); return { k: 'cmpobj', ty, line }; }
      const close = this.is('{') ? '}' : ')';
      if (!this.is('(') && !this.is('{')) throw this.err(`Expected ( or { after the type ${ty.name}.`);
      this.p++;
      return { k: 'construct', ty, args: this.parseArgs(close), line };
    }
    this.p++;
    let name = t.v;
    if (this.is('::') && this.peek().t === 'id') { this.p++; name = name + '::' + this.name(); }
    return { k: 'id', name, line };
  }
  parser_isStruct(n) { return this.structs.has(n); }
  parseLambda() {
    const line = this.tk.line;
    this.expect('[');
    let byValue = false;
    while (!this.eat(']')) { if (this.is('=')) byValue = true; this.p++; }
    const params = this.is('(') ? this.parseParams() : [];
    while (this.eat('mutable') || this.eat('noexcept'));
    let ret = null;
    if (this.eat('->')) ret = this.parseType();
    const body = this.parseBlock();
    return { k: 'lambda', params, ret, body, byValue, line };
  }
}

/* ---------------- Values ---------------- */
let OBJ_ID = 0;
const newId = () => ++OBJ_ID;
class Ch { constructor(c) { this.c = c; } toString() { return String.fromCharCode(this.c); } }
class Cell {
  constructor(ty, v, name) { this.ty = ty; this.v = v; this.name = name; this.id = newId(); }
  get() { return this.v; }
  set(x) { this.v = coerce(x, this.ty); }
}
const NULLPTR = Object.freeze({ kind: 'ptr', target: null });
const OSTREAM = { kind: 'ostream' };
const ISTREAM = { kind: 'istream' };
const ENDL = { kind: 'endl' };
const isObj = v => v && typeof v === 'object' && !(v instanceof Ch);
const toNum = v => {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (v instanceof Ch) return v.c;
  if (v && v.kind === 'ptr') return v.target ? 1 : 0;
  throw new CppError(`Expected a number, but got ${describe(v)}.`);
};
const truthy = v => {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (v instanceof Ch) return v.c !== 0;
  if (v && v.kind === 'ptr') return !!v.target;
  if (v === ISTREAM) return !ISTREAM.fail;
  if (v && v.kind === 'iter') return true;
  throw new CppError(`${describe(v)} can't be used as true or false.`);
};
function describe(v) {
  if (v == null) return 'nothing';
  if (typeof v === 'string') return 'a string';
  if (typeof v === 'number') return 'a number';
  if (typeof v === 'boolean') return 'a bool';
  if (v instanceof Ch) return 'a char';
  if (v.kind === 'struct') return 'a ' + v.sname;
  if (v.kind === 'ptr') return 'a pointer';
  return 'a ' + v.kind;
}
function typeStr(ty) {
  if (!ty) return '?';
  let s = ty.name.startsWith('#') ? ty.name.slice(1) : ty.name;
  if (ty.args && ty.args.length) s += '<' + ty.args.map(typeStr).join(', ') + '>';
  return s + '*'.repeat(ty.ptr || 0) + (ty.ref ? '&' : '');
}
const CONTAINERS = new Set(['vector', 'stack', 'queue', 'deque', 'priority_queue', 'map', 'unordered_map', 'set', 'unordered_set', 'multiset', 'array']);

function keyOf(k) {
  if (typeof k === 'number') return 'n' + k;
  if (typeof k === 'string') return 's' + k;
  if (k instanceof Ch) return 'n' + k.c;
  if (typeof k === 'boolean') return 'n' + (k ? 1 : 0);
  if (k && k.kind === 'struct') return 'o' + Object.values(k.f).map(keyOf).join('|');
  if (k && k.kind === 'vector') return 'v' + k.items.map(keyOf).join('|');
  return 'x' + String(k);
}
function cmpVals(a, b) {
  if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
  if (a && a.kind === 'struct' && b && b.kind === 'struct') {
    for (const k of Object.keys(a.f)) { const c = cmpVals(a.f[k], b.f[k]); if (c) return c; }
    return 0;
  }
  if (a && a.kind === 'vector' && b && b.kind === 'vector') {
    for (let i = 0; i < Math.min(a.items.length, b.items.length); i++) { const c = cmpVals(a.items[i], b.items[i]); if (c) return c; }
    return a.items.length - b.items.length;
  }
  const x = toNum(a), y = toNum(b);
  return x < y ? -1 : x > y ? 1 : 0;
}
function clone(v) {
  if (!isObj(v)) return v;
  switch (v.kind) {
    case 'struct': { const o = { kind: 'struct', sname: v.sname, f: {}, id: newId(), def: v.def }; for (const k in v.f) o.f[k] = clone(v.f[k]); return o; }
    case 'vector': case 'stack': case 'queue': case 'deque': case 'priority_queue': case 'set': case 'unordered_set': case 'multiset':
      return Object.assign({}, v, { items: v.items.map(clone), id: newId() });
    case 'map': case 'unordered_map':
      return Object.assign({}, v, { entries: v.entries.map(e => ({ k: clone(e.k), v: clone(e.v) })), id: newId(), index: null });
    default: return v;
  }
}
function coerce(v, ty) {
  if (!ty) return v;
  if (ty.ptr) {
    if (v === 0 || v == null || (v && v.kind === 'ptr' && !v.target)) return NULLPTR;
    if (v && v.kind === 'ptr') return v;
    if (v && (v.kind === 'vector')) return { kind: 'ptr', target: v, index: 0 };
    if (v && v.kind === 'closure') return v;
    throw new CppError(`Can't store ${describe(v)} in a ${typeStr(ty)} pointer.`);
  }
  switch (ty.name) {
    case 'int': { if (typeof v === 'string') throw new CppError('Can\'t store a string in an int.'); const n = Math.trunc(toNum(v)); return n | 0; }
    case 'long long': { if (typeof v === 'string') throw new CppError('Can\'t store a string in a long long.'); return Math.trunc(toNum(v)); }
    case 'double': if (typeof v === 'string') throw new CppError('Can\'t store a string in a double.'); return toNum(v);
    case 'bool': return truthy(v);
    case 'char': return v instanceof Ch ? v : new Ch(toNum(v) & 0xffff);
    case 'string':
      if (typeof v === 'string') return v;
      if (v instanceof Ch) return String.fromCharCode(v.c);
      if (v && v.kind === 'list') return v.items.map(x => x instanceof Ch ? x.toString() : String(x)).join('');
      throw new CppError(`Can't store ${describe(v)} in a string.`);
    case 'auto': return clone(v);
    case 'void': return undefined;
    case 'function': return v;
  }
  if (v && v.kind === 'list') return null; // the interpreter builds lists into objects (needs a generator)
  if (isObj(v)) {
    const want = ty.name === 'array' ? 'vector' : ty.name;
    const kind = v.kind === 'struct' ? v.sname : v.kind;
    const same = kind === want || (want === 'map' && kind === 'unordered_map') || (want === 'unordered_map' && kind === 'map') ||
      (want === 'set' && kind === 'unordered_set') || (want === 'unordered_set' && kind === 'set');
    if (!same) throw new CppError(`Can't store ${describe(v)} in a ${typeStr(ty)}.`);
    return clone(v);
  }
  throw new CppError(`Can't store ${describe(v)} in a ${typeStr(ty)}.`);
}

/* Number formatting the way cout does it by default (6 significant digits) */
function fmtDouble(x, st) {
  if (!isFinite(x)) return isNaN(x) ? 'nan' : (x < 0 ? '-inf' : 'inf');
  if (st.fixed) return x.toFixed(st.prec);
  let s = x.toPrecision(st.prec);
  if (s.includes('e')) {
    let [m, e] = s.split('e');
    if (m.includes('.')) m = m.replace(/0+$/, '').replace(/\.$/, '');
    const sign = e[0] === '-' ? '-' : '+';
    e = e.replace(/^[+-]/, '').padStart(2, '0');
    return m + 'e' + sign + e;
  }
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  return s;
}

/* ---------------- Interpreter ---------------- */
const MAX_STEPS = 4000;
const MAX_DEPTH = 120;
class Signal { constructor(type, v) { this.type = type; this.v = v; } }

class Interp {
  constructor(prog, input, src) {
    this.prog = prog; this.src = src;
    this.input = input || ''; this.inPos = 0;
    this.out = '';
    this.st = { prec: 6, fixed: false, boolalpha: false };
    this.frames = [];
    this.globals = new Map();
    this.heap = [];
    this.steps = [];
    this.stepCount = 0;
    ISTREAM.fail = false;
  }
  err(m, node) { return new CppError(m, node ? node.line : this.curLine); }
  get frame() { return this.frames[this.frames.length - 1]; }

  /* Record a snapshot of everything, before a statement on this line runs */
  step(line, note) {
    this.curLine = line;
    if (this.frame) this.frame.line = line;
    this.stepCount++;
    if (this.stepCount > MAX_STEPS) throw new CppError(`Stopped after ${MAX_STEPS.toLocaleString()} steps. The program may loop forever, or the input is too big to watch step by step. Try a smaller input.`, line, 'limit');
    this.steps.push(snapshot(this, line, note));
  }

  run() {
    try {
      // Globals
      this.frames.push({ name: 'global', scopes: [this.globals], line: 0, id: newId(), isGlobal: true });
      const g = this.execGlobals();
      for (let r = g.next(); !r.done; r = g.next());
      this.frames.pop();
      const mains = this.prog.funcs.get('main');
      if (!mains) throw new CppError('There is no main() function. Write int main() { ... } so the program has a place to start.', 1, 'syntax');
      const it = this.callFunction(mains[0], [], null, null, 'main');
      let r; for (r = it.next(); !r.done; r = it.next());
      this.curLine = mains[0].body.end || this.curLine;
      this.frames = [];
      this.steps.push(snapshot(this, this.curLine, 'end'));
      return { ok: true };
    } catch (e) {
      if (!(e instanceof CppError)) { console.error(e); e = new CppError('The visualizer hit something it does not support here (' + (e.message || e) + ').', this.curLine); }
      if (e.line == null) e.line = this.curLine;
      this.steps.push(snapshot(this, e.line, 'error', e));
      return { ok: false, error: e };
    }
  }
  *execGlobals() { for (const d of this.prog.globals) yield* this.execDecl(d, true); }

  /* Scopes and lookup */
  lookup(name) {
    const f = this.frame;
    if (f) {
      for (let i = f.scopes.length - 1; i >= 0; i--) if (f.scopes[i].has(name)) return f.scopes[i].get(name);
      if (f.thisObj && name in f.thisObj.f) return this.fieldLv(f.thisObj, name);
    }
    if (this.globals.has(name)) return this.globals.get(name);
    return null;
  }
  declare(name, cell) { const f = this.frame; f.scopes[f.scopes.length - 1].set(name, cell); }
  fieldLv(obj, name) {
    const def = this.prog.structs.get(obj.sname);
    const fd = def ? def.fields.find(x => x.name === name) : null;
    const ty = fd ? fd.ty : (obj.ftypes ? obj.ftypes[name] : null);
    return { get: () => obj.f[name], set: v => { obj.f[name] = coerce(v, ty); }, ty, obj, field: name };
  }

  /* ---------- statements ---------- */
  *exec(s) {
    switch (s.k) {
      case 'block': {
        this.frame.scopes.push(new Map());
        try {
          for (const st of s.body) { const r = yield* this.exec(st); if (r) return r; }
        } finally { this.frame.scopes.pop(); }
        return null;
      }
      case 'empty': return null;
      case 'expr': this.step(s.line); yield; yield* this.eval(s.e); return null;
      case 'decl': this.step(s.line); yield; yield* this.execDecl(s); return null;
      case 'bind': {
        this.step(s.line); yield;
        const v = s.ref ? yield* this.evalL(s.init) : { get: () => null };
        const val = s.ref ? v.get() : clone(yield* this.eval(s.init));
        if (val && val.kind === 'struct') {
          const keys = Object.keys(val.f);
          s.names.forEach((n, i) => this.declare(n, s.ref ? this.fieldLv(val, keys[i]) : new Cell(this.fieldLv(val, keys[i]).ty || T('auto'), val.f[keys[i]], n)));
        } else if (val && val.kind === 'vector') {
          s.names.forEach((n, i) => this.declare(n, new Cell(val.elT, val.items[i], n)));
        } else throw this.err('auto [a, b] needs a pair or a struct on the right.', s);
        return null;
      }
      case 'if': {
        this.step(s.line); yield;
        this.frame.scopes.push(new Map());
        try {
          if (s.init) yield* this.execDecl(s.init);
          if (truthy(yield* this.eval(s.cond))) return yield* this.exec(s.then);
          if (s.els) return yield* this.exec(s.els);
        } finally { this.frame.scopes.pop(); }
        return null;
      }
      case 'while': {
        for (;;) {
          this.step(s.line); yield;
          if (!truthy(yield* this.eval(s.cond))) return null;
          const r = yield* this.exec(s.body);
          if (r) { if (r.type === 'break') return null; if (r.type === 'return') return r; }
        }
      }
      case 'do': {
        for (;;) {
          const r = yield* this.exec(s.body);
          if (r) { if (r.type === 'break') return null; if (r.type === 'return') return r; }
          this.step(s.condLine); yield;
          if (!truthy(yield* this.eval(s.cond))) return null;
        }
      }
      case 'for': {
        this.frame.scopes.push(new Map());
        try {
          if (s.init) { this.step(s.line); yield; if (s.init.k === 'decl') yield* this.execDecl(s.init); else yield* this.eval(s.init.e); }
          let first = true;
          for (;;) {
            if (!first) { this.step(s.line, 'step'); yield; if (s.step) yield* this.eval(s.step); }
            first = false;
            if (s.cond && !truthy(yield* this.eval(s.cond))) return null;
            const r = yield* this.exec(s.body);
            if (r) { if (r.type === 'break') return null; if (r.type === 'return') return r; }
          }
        } finally { this.frame.scopes.pop(); }
      }
      case 'rangefor': {
        this.step(s.line); yield;
        const coll = yield* this.eval(s.range);
        const seq = this.iterate(coll, s);
        for (let i = 0; i < seq.length(); i++) {
          this.frame.scopes.push(new Map());
          try {
            const lv = seq.at(i);
            if (s.names) {
              const val = lv.get();
              const keys = Object.keys(val.f);
              s.names.forEach((n, k) => this.declare(n, s.ty.ref ? this.fieldLv(val, keys[k]) : new Cell(this.fieldLv(val, keys[k]).ty || T('auto'), clone(val.f[keys[k]]), n)));
            } else if (s.ty.ref) this.declare(s.name, lv);
            else {
              const ty = s.ty.name === 'auto' ? (lv.ty || T('auto')) : s.ty;
              this.declare(s.name, new Cell(Object.assign({}, ty, { ref: false }), coerce(clone(lv.get()), ty), s.name));
            }
            if (i > 0 || true) { this.step(s.line, 'item'); yield; }
            const r = yield* this.exec(s.body);
            if (r) { if (r.type === 'break') return null; if (r.type === 'return') return r; }
          } finally { this.frame.scopes.pop(); }
        }
        return null;
      }
      case 'return': {
        this.step(s.line); yield;
        const v = s.e ? (this.frame.retRef ? yield* this.evalL(s.e) : yield* this.eval(s.e)) : undefined;
        return new Signal('return', v);
      }
      case 'break': this.step(s.line); yield; return new Signal('break');
      case 'continue': this.step(s.line); yield; return new Signal('continue');
      case 'switch': {
        this.step(s.line); yield;
        const v = yield* this.eval(s.e);
        let idx = -1;
        for (let i = 0; i < s.cases.length; i++) {
          if (s.cases[i].v && cmpVals(yield* this.eval(s.cases[i].v), v) === 0) { idx = i; break; }
        }
        if (idx < 0) idx = s.cases.findIndex(c => !c.v);
        if (idx < 0) return null;
        this.frame.scopes.push(new Map());
        try {
          for (let i = idx; i < s.cases.length; i++)
            for (const st of s.cases[i].body) {
              const r = yield* this.exec(st);
              if (r) { if (r.type === 'break') return null; return r; }
            }
        } finally { this.frame.scopes.pop(); }
        return null;
      }
    }
    throw this.err('This kind of statement is not supported: ' + s.k, s);
  }
  *execDecl(d, global) {
    for (const v of d.vars) {
      if (this.lookupLocal(v.name)) throw this.err(`'${v.name}' is already declared in this scope.`, v);
      let cell;
      if (v.ty.ref) {
        if (!v.init) throw this.err(`The reference ${v.name} must be bound to a variable when it is declared.`, v);
        const lv = yield* this.evalL(v.form === '=' ? v.init : v.init[0]);
        lv.ty = lv.ty || v.ty; cell = lv;
      } else if (v.dims.length) {
        const dims = [];
        for (const de of v.dims) dims.push(de ? toNum(yield* this.eval(de)) : null);
        let initList = null;
        if (v.init) initList = v.form === '=' ? (v.init.k === 'list' ? v.init.items : null) : v.init;
        if (v.init && v.form === '=' && v.init.k === 'str') { // char s[] = "abc"
          cell = new Cell(T('string'), (yield* this.eval(v.init)), v.name);
        } else {
          if (dims[0] == null) dims[0] = initList ? initList.length : 0;
          const arr = yield* this.makeArray(v.ty, dims, initList);
          cell = new Cell(T('vector', [this.elemTypeOfArray(v.ty, dims.length - 1)]), arr, v.name);
          cell.isArray = true;
        }
      } else {
        let val;
        const ty = v.ty;
        if (!v.init) val = yield* this.defaultValue(ty, v);
        else if (v.form === '=') {
          if (v.init.k === 'list') val = yield* this.fromList(ty, v.init.items, v);
          else {
            const raw = yield* this.eval(v.init);
            val = ty.name === 'auto' && !ty.ptr ? clone(raw) : yield* this.convert(raw, ty, v);
          }
        } else if (v.form === '{}') val = yield* this.fromList(ty, v.init, v);
        else val = yield* this.construct(ty, v.init, v);
        let cty = ty;
        if (ty.name === 'auto') cty = this.typeOfValue(val, v.init && v.form === '=' ? v.init : null);
        cell = new Cell(Object.assign({}, cty, { ref: false }), val, v.name);
      }
      if (cell.name == null) cell.name = v.name;
      this.declare(v.name, cell);
      void global;
    }
  }
  lookupLocal(name) { const f = this.frame; const s = f.scopes[f.scopes.length - 1]; return s.has(name) ? s.get(name) : null; }
  elemTypeOfArray(ty, depth) { let t = Object.assign({}, ty, { ref: false }); for (let i = 0; i < depth; i++) t = T('vector', [t]); return t; }
  *makeArray(ty, dims, list) {
    const n = dims[0];
    if (n < 0) throw this.err('An array size cannot be negative.');
    if (n > 100000) throw this.err('That array is too big to visualize. Use fewer than 100,000 elements.');
    const elT = this.elemTypeOfArray(ty, dims.length - 1);
    const items = [];
    for (let i = 0; i < n; i++) {
      if (dims.length > 1) items.push(yield* this.makeArray(ty, dims.slice(1), list && list[i] && list[i].k === 'list' ? list[i].items : null));
      else if (list && i < list.length) items.push(yield* this.convert(yield* this.eval(list[i]), elT));
      else items.push(list ? zeroOf(elT) : (yield* this.defaultValue(elT)));
    }
    return { kind: 'vector', elT, items, id: newId(), fixed: true };
  }
  *convert(v, ty, node) {
    if (v && v.kind === 'list') return yield* this.fromList(ty, v.items, node, true);
    if (ty.name && this.prog.structs.has(ty.name) && !ty.ptr && v && v.kind !== 'struct') return yield* this.construct(ty, [{ k: 'value', v, line: node && node.line }], node);
    if (ty.name === 'string' && !ty.ptr && v && v.kind === 'vector') throw this.err('Can\'t store a vector in a string.', node);
    try { return coerce(v, ty); } catch (e) { if (e instanceof CppError && e.line == null && node) e.line = node.line; throw e; }
  }

  /* Default value of a type: what a declared-but-not-initialized variable holds */
  *defaultValue(ty, node) {
    if (ty.ptr) return NULLPTR;
    if (this.prog.structs.has(ty.name)) return yield* this.newStruct(this.prog.structs.get(ty.name), [], node);
    return this.emptyOf(ty);
  }
  emptyOf(ty) {
    switch (ty.name) {
      case 'int': case 'long long': case 'double': return 0;
      case 'bool': return false;
      case 'char': return new Ch(0);
      case 'string': return '';
      case 'auto': return 0;
      case 'vector': case 'array': {
        const v = { kind: 'vector', elT: ty.args[0] || T('int'), items: [], id: newId() };
        if (ty.name === 'array') { const n = Number((ty.args[1] || T('#0')).name.slice(1)); for (let i = 0; i < n; i++) v.items.push(zeroOf(v.elT)); v.fixed = true; }
        return v;
      }
      case 'stack': case 'queue': case 'deque':
        return { kind: ty.name, elT: ty.args[0] || T('int'), items: [], id: newId() };
      case 'priority_queue': {
        const cmpT = ty.args[2];
        return { kind: 'priority_queue', elT: ty.args[0] || T('int'), items: [], id: newId(), min: !!(cmpT && cmpT.name === 'greater'), cmp: null };
      }
      case 'map': case 'unordered_map':
        return { kind: ty.name, kT: ty.args[0] || T('int'), vT: ty.args[1] || T('int'), entries: [], id: newId() };
      case 'set': case 'unordered_set': case 'multiset':
        return { kind: ty.name, elT: ty.args[0] || T('int'), items: [], id: newId() };
      case 'pair': {
        const o = { kind: 'struct', sname: 'pair', f: { first: zeroOf(ty.args[0] || T('int')), second: zeroOf(ty.args[1] || T('int')) }, id: newId(), ftypes: { first: ty.args[0], second: ty.args[1] } };
        return o;
      }
      case 'function': return null;
    }
    if (ty.name === 'void') return undefined;
    throw this.err(`The type '${typeStr(ty)}' is not supported here.`);
  }
  *fromList(ty, items, node, already) {
    const vals = [];
    for (const it of items) vals.push(already ? it : (it.k === 'list' ? { kind: 'list', items: yield* this.evalList(it.items) } : yield* this.eval(it)));
    if (ty.ptr) return vals.length ? coerce(vals[0], ty) : NULLPTR;
    switch (ty.name) {
      case 'int': case 'long long': case 'double': case 'bool': case 'char': case 'auto':
        if (ty.name === 'auto') throw this.err('auto cannot be initialized with a { } list here. Write the type.', node);
        return vals.length ? coerce(vals[0], ty) : this.emptyOf(ty);
      case 'string': return vals.length ? (vals.length === 1 && typeof vals[0] === 'string' ? vals[0] : coerce({ kind: 'list', items: vals }, ty)) : '';
      case 'vector': case 'array': case 'stack': case 'queue': case 'deque': case 'set': case 'unordered_set': case 'multiset': case 'priority_queue': {
        const c = this.emptyOf(ty);
        const elT = c.elT;
        const conv = [];
        for (const x of vals) conv.push(yield* this.convert(x, elT, node));
        if (ty.name === 'array') { conv.forEach((x, i) => { c.items[i] = x; }); return c; }
        if (c.kind === 'set' || c.kind === 'unordered_set' || c.kind === 'multiset') { for (const x of conv) this.setInsert(c, x); return c; }
        if (c.kind === 'priority_queue') { for (const x of conv) yield* this.pqPush(c, x); return c; }
        c.items = conv; return c;
      }
      case 'map': case 'unordered_map': {
        const m = this.emptyOf(ty);
        for (const x of vals) {
          const pr = x && x.kind === 'list' ? x.items : x && x.kind === 'struct' ? [x.f.first, x.f.second] : null;
          if (!pr) throw this.err('Each map entry needs a key and a value, like {"a", 1}.', node);
          this.mapSet(m, coerce(pr[0], m.kT), yield* this.convert(pr[1], m.vT, node), true);
        }
        return m;
      }
      case 'pair': {
        const p = this.emptyOf(ty);
        if (vals.length >= 2) { p.f.first = yield* this.convert(vals[0], p.ftypes.first || T('auto'), node); p.f.second = yield* this.convert(vals[1], p.ftypes.second || T('auto'), node); }
        return p;
      }
    }
    if (this.prog.structs.has(ty.name)) return yield* this.newStruct(this.prog.structs.get(ty.name), vals.map(v => ({ k: 'value', v })), node, false, true);
    throw this.err(`Can't build a ${typeStr(ty)} from a { } list.`, node);
  }
  *evalList(items) { const out = []; for (const it of items) out.push(it.k === 'list' ? { kind: 'list', items: yield* this.evalList(it.items) } : yield* this.eval(it)); return out; }

  /* T x(args) or T(args) */
  *construct(ty, args, node) {
    if (ty.ptr) return args.length ? coerce(yield* this.eval(args[0]), ty) : NULLPTR;
    if (this.prog.structs.has(ty.name)) return yield* this.newStruct(this.prog.structs.get(ty.name), args, node);
    const vals = [];
    for (const a of args) vals.push(yield* this.eval(a));
    switch (ty.name) {
      case 'vector': {
        const v = this.emptyOf(ty);
        if (vals.length === 1 && vals[0] && vals[0].kind === 'vector') { v.items = vals[0].items.map(clone); return v; }
        if (vals.length === 2 && vals[0] && vals[0].kind === 'iter') { const a = vals[0], b = vals[1]; for (let i = a.i; i < b.i; i++) v.items.push(coerce(clone(a.seq.get(i)), v.elT)); return v; }
        if (vals.length >= 1) {
          const n = toNum(vals[0]);
          if (n < 0) throw this.err('A vector size cannot be negative.', node);
          if (n > 100000) throw this.err('That vector is too big to visualize. Use fewer than 100,000 elements.', node);
          for (let i = 0; i < n; i++) v.items.push(vals.length > 1 ? yield* this.convert(clone(vals[1]), v.elT, node) : (yield* this.defaultValue(v.elT)));
        }
        return v;
      }
      case 'string':
        if (vals.length === 2 && typeof vals[1] !== 'string' && !(vals[1] && vals[1].kind === 'iter')) return String.fromCharCode(toNum(vals[1])).repeat(toNum(vals[0]));
        if (vals.length === 2 && vals[0] && vals[0].kind === 'iter') { let s = ''; for (let i = vals[0].i; i < vals[1].i; i++) s += vals[0].seq.get(i).toString(); return s; }
        return vals.length ? coerce(vals[0], ty) : '';
      case 'pair': { const p = this.emptyOf(ty); if (vals.length === 2) { p.f.first = coerce(vals[0], p.ftypes.first); p.f.second = coerce(vals[1], p.ftypes.second); } return p; }
      case 'priority_queue': case 'set': case 'map': case 'unordered_map': case 'unordered_set': case 'stack': case 'queue': case 'deque': case 'multiset': {
        const c = this.emptyOf(ty);
        if (vals.length === 1 && vals[0] && vals[0].kind === 'closure') c.cmp = vals[0];
        else if (vals.length === 1 && vals[0] && vals[0].kind === c.kind) return clone(vals[0]);
        else if (vals.length === 2 && vals[0] && vals[0].kind === 'iter') { for (let i = vals[0].i; i < vals[1].i; i++) { const x = clone(vals[0].seq.get(i)); if (c.kind.includes('set')) this.setInsert(c, x); else if (c.kind === 'priority_queue') yield* this.pqPush(c, x); else c.items.push(x); } }
        return c;
      }
    }
    if (!vals.length) return yield* this.defaultValue(ty, node);
    return coerce(vals[0], ty);
  }

  /* Build a struct object: field defaults, then the matching constructor */
  *newStruct(def, args, node, heap, aggregate) {
    const obj = { kind: 'struct', sname: def.name, f: {}, id: newId(), def: def.name };
    if (heap) { obj.heap = true; this.heap.push(obj); }
    // field defaults
    const pre = { name: def.name + ' (fields)', scopes: [new Map()], thisObj: obj, line: node ? node.line : this.curLine, id: newId(), hidden: true };
    this.frames.push(pre);
    try {
      for (const fd of def.fields) {
        if (fd.dims && fd.dims.length) { const dims = []; for (const d of fd.dims) dims.push(toNum(yield* this.eval(d))); obj.f[fd.name] = yield* this.makeArray(fd.ty, dims, null); continue; }
        if (fd.init) obj.f[fd.name] = fd.init.k === 'list' ? yield* this.fromList(fd.ty, fd.init.items, fd.init) : yield* this.convert(yield* this.eval(fd.init), fd.ty, fd.init);
        else obj.f[fd.name] = fd.ty.ptr ? NULLPTR : (this.prog.structs.has(fd.ty.name) ? yield* this.defaultValue(fd.ty) : this.emptyOf(fd.ty));
      }
    } finally { this.frames.pop(); }
    const argVals = args;
    const ctor = this.pickOverload(def.ctors, argVals.length);
    if (!ctor) {
      if (!def.ctors.length || aggregate) {
        // aggregate: Node{5, nullptr} fills fields in order
        if (argVals.length > def.fields.length) throw this.err(`${def.name} has ${def.fields.length} fields, but ${argVals.length} values were given.`, node);
        for (let i = 0; i < argVals.length; i++) {
          const a = argVals[i];
          const v = a.k === 'value' ? a.v : yield* this.eval(a);
          obj.f[def.fields[i].name] = yield* this.convert(v, def.fields[i].ty, node);
        }
        return obj;
      }
      if (argVals.length === 0) return obj;
      throw this.err(`${def.name} has no constructor that takes ${argVals.length} argument${argVals.length === 1 ? '' : 's'}.`, node);
    }
    yield* this.callFunction(ctor, argVals, obj, node, def.name + '::' + def.name);
    return obj;
  }
  pickOverload(list, n) {
    if (!list) return null;
    return list.find(f => f.params.length === n) || list.find(f => f.params.length > n && f.params.slice(n).every(p => p.def)) || null;
  }

  /* Call a user function. args: AST nodes (or {k:'value'} wrappers). */
  *callFunction(fn, args, thisObj, node, label, closure) {
    if (this.frames.filter(f => !f.hidden).length >= MAX_DEPTH) throw this.err(`Stack overflow: more than ${MAX_DEPTH} calls are active. A recursive function probably never reaches its base case.`, node);
    if (args.length > fn.params.length) throw this.err(`${fn.name}() takes ${fn.params.length} argument${fn.params.length === 1 ? '' : 's'}, but ${args.length} were given.`, node);
    const scope = new Map();
    const bound = [];
    for (let i = 0; i < fn.params.length; i++) {
      const p = fn.params[i];
      let cell;
      if (i < args.length) {
        const a = args[i];
        if (p.ty.ref && !p.ty.isConst && a.k !== 'value') {
          const lv = yield* this.evalL(a);
          cell = lv;
        } else if (p.ty.ref && a.k !== 'value' && isLvalueNode(a)) {
          cell = yield* this.evalL(a);
        } else {
          const v = a.k === 'value' ? a.v : yield* this.eval(a);
          const pty = Object.assign({}, p.ty, { ref: false });
          const val = pty.name === 'auto' ? clone(v) : (p.ty.arrParam ? v : yield* this.convert(clone(v), pty, node));
          cell = new Cell(pty.name === 'auto' ? this.typeOfValue(v) : pty, p.ty.arrParam && v && v.kind === 'vector' ? { kind: 'ptr', target: v, index: 0 } : val, p.name);
          if (p.ty.arrParam && v && v.kind === 'vector') { cell = v; cell = { get: () => v, set: () => { throw this.err('Can\'t assign to an array parameter.'); }, ty: T('vector', [v.elT]), name: p.name, alias: true }; }
        }
      } else if (p.def) {
        const v = yield* this.eval(p.def);
        cell = new Cell(Object.assign({}, p.ty, { ref: false }), yield* this.convert(v, Object.assign({}, p.ty, { ref: false }), node), p.name);
      } else throw this.err(`${fn.name}() needs ${fn.params.length} argument${fn.params.length === 1 ? '' : 's'}, but only ${args.length} were given.`, node);
      scope.set(p.name, cell);
      bound.push(p.name);
    }
    const frame = { name: label || fn.name, scopes: closure ? closure.scopes.concat([scope]) : [scope], params: bound, thisObj, line: fn.line, id: newId(), retRef: fn.ret && fn.ret.ref, closureDepth: closure ? closure.scopes.length : 0 };
    this.frames.push(frame);
    try {
      if (fn.inits) {
        this.step(fn.line, 'enter'); yield;
        const def = this.prog.structs.get(thisObj.sname);
        for (const ini of fn.inits) {
          const fd = def.fields.find(x => x.name === ini.f);
          if (!fd) throw this.err(`${def.name} has no field named ${ini.f}.`, fn);
          const vals = [];
          for (const a of ini.args) vals.push(yield* this.eval(a));
          thisObj.f[ini.f] = vals.length === 1 ? yield* this.convert(vals[0], fd.ty, fn) : yield* this.construct(fd.ty, vals.map(v => ({ k: 'value', v })), fn);
        }
      }
      const r = yield* this.exec(fn.body);
      let ret = r && r.type === 'return' ? r.v : undefined;
      if (fn.ret && fn.ret.name !== 'void' && !(fn.ret.name === 'auto') && !fn.ret.ref && ret !== undefined) ret = yield* this.convert(ret, fn.ret, node);
      if (ret === undefined && fn.ret && fn.ret.name !== 'void' && fn.name !== 'main' && !fn.inits && !closure) throw this.err(`${fn.name}() reached its end without returning a value.`, { line: fn.body.end || fn.line });
      if (ret === undefined && fn.name === 'main') ret = 0;
      return ret;
    } finally { this.frames.pop(); }
  }

  typeOfValue(v, node) {
    if (typeof v === 'number') return T(node && this.isFloatExpr(node) || (!Number.isInteger(v)) ? 'double' : 'int');
    if (typeof v === 'boolean') return T('bool');
    if (typeof v === 'string') return T('string');
    if (v instanceof Ch) return T('char');
    if (!v) return T('auto');
    if (v.kind === 'ptr') return { name: v.target && v.target.sname ? v.target.sname : 'auto', args: [], ptr: 1 };
    if (v.kind === 'struct') return v.sname === 'pair' ? T('pair', [v.ftypes && v.ftypes.first || this.typeOfValue(v.f.first), v.ftypes && v.ftypes.second || this.typeOfValue(v.f.second)]) : T(v.sname);
    if (v.kind === 'vector') return T('vector', [v.elT]);
    if (v.kind === 'iter') return T('iterator');
    if (v.kind === 'closure') return T('function');
    if (v.kind === 'map' || v.kind === 'unordered_map') return T(v.kind, [v.kT, v.vT]);
    if (v.elT) return T(v.kind, [v.elT]);
    return T('auto');
  }
  /* Is this expression floating point? Used for integer division and printing. */
  isFloatExpr(n) {
    const t = this.staticType(n);
    return t && t.name === 'double' && !t.ptr;
  }
  staticType(n) {
    try {
      switch (n.k) {
        case 'num': return T(n.f ? 'double' : 'int');
        case 'chr': return T('char');
        case 'str': return T('string');
        case 'bool': return T('bool');
        case 'id': { if (n.name === 'M_PI') return T('double'); const c = this.lookup(n.name); if (c && c.ty) return c.ty; if (c) return this.typeOfValue(c.get()); return null; }
        case 'bin':
          if (['+', '-', '*', '/', '%'].includes(n.op)) {
            const a = this.staticType(n.l), b = this.staticType(n.r);
            if ((a && a.name === 'string' && !a.ptr) || (b && b.name === 'string' && !b.ptr)) return T('string');
            if ((a && a.name === 'double' && !a.ptr) || (b && b.name === 'double' && !b.ptr)) return T('double');
            if (a && a.name === 'long long' || b && b.name === 'long long') return T('long long');
            return T('int');
          }
          if (['<<', '>>'].includes(n.op)) return this.staticType(n.l);
          return T('bool');
        case 'unary': if (n.op === '!') return T('bool'); if (n.op === '*') { const t = this.staticType(n.e); return t ? Object.assign({}, t, { ptr: Math.max(0, (t.ptr || 0) - 1) }) : null; } if (n.op === '-' || n.op === '+') { const t = this.staticType(n.e); return t && t.name === 'char' ? T('int') : t; } return this.staticType(n.e);
        case 'post': return this.staticType(n.e);
        case 'assign': return this.staticType(n.l);
        case 'ternary': { const a = this.staticType(n.a), b = this.staticType(n.b); return a && a.name === 'double' ? a : b && b.name === 'double' ? b : a; }
        case 'cast': return n.ty;
        case 'index': { const t = this.staticType(n.a); if (!t) return null; if (t.ptr) return Object.assign({}, t, { ptr: t.ptr - 1 }); if (t.name === 'string') return T('char'); if (t.name === 'map' || t.name === 'unordered_map') return t.args[1]; return t.args && t.args[0]; }
        case 'member': case 'arrow': {
          const t = this.staticType(n.o);
          if (!t) return null;
          if (t.name === 'pair') return n.name === 'first' ? t.args[0] : n.name === 'second' ? t.args[1] : null;
          const def = this.prog.structs.get(t.name);
          if (def) { const fd = def.fields.find(f => f.name === n.name); return fd ? fd.ty : null; }
          return null;
        }
        case 'call': {
          if (n.f.k === 'id') {
            const fl = this.prog.funcs.get(n.f.name);
            if (fl) return fl[0].ret;
            if (['sqrt', 'pow', 'log', 'log2', 'log10', 'exp', 'sin', 'cos', 'tan', 'atan2', 'floor', 'ceil', 'round', 'fabs', 'hypot', 'stod', 'cbrt', 'asin', 'acos', 'atan', 'fmod', 'fmin', 'fmax', 'trunc'].includes(n.f.name)) return T('double');
            if (['min', 'max', 'abs'].includes(n.f.name) && n.args.length) { for (const a of n.args) { const t = this.staticType(a); if (t && t.name === 'double') return t; } return this.staticType(n.args[0]); }
            if (n.f.name === 'to_string' || n.f.name === 'substr') return T('string');
            const c = this.lookup(n.f.name);
            if (c) { const v = c.get(); if (v && v.kind === 'closure' && v.fn.ret) return v.fn.ret; }
            return null;
          }
          if (n.f.k === 'member' || n.f.k === 'arrow') {
            const t = this.staticType(n.f.o);
            if (!t) return null;
            const m = n.f.name;
            if (['top', 'front', 'back', 'at'].includes(m)) return t.name === 'string' ? T('char') : (t.name === 'map' || t.name === 'unordered_map') ? t.args[1] : t.args && t.args[0];
            if (m === 'substr') return T('string');
            const def = this.prog.structs.get(t.name);
            if (def && def.methods.has(m)) return def.methods.get(m)[0].ret;
            return T('int');
          }
          return null;
        }
        case 'limit': return n.ty;
      }
    } catch (_) { return null; }
    return null;
  }

  /* ---------- expressions ---------- */
  /* Returns an lvalue: { get(), set(v), ty } */
  *evalL(n) {
    switch (n.k) {
      case 'id': {
        const c = this.lookup(n.name);
        if (!c) {
          if (this.prog.funcs.has(n.name)) return { get: () => ({ kind: 'fnref', name: n.name }), set: () => { throw this.err('Can\'t assign to a function.', n); } };
          throw this.err(`'${n.name}' was not declared. Check the spelling, or declare it before using it.`, n);
        }
        return c;
      }
      case 'index': {
        const base = yield* this.evalL(n.a);
        const b = base.get();
        const iv = yield* this.eval(n.i);
        if (b && (b.kind === 'map' || b.kind === 'unordered_map')) {
          const k = coerce(iv, b.kT);
          let e = this.mapFind(b, k);
          if (!e) { e = this.mapSet(b, k, yield* this.defaultValue(b.vT), true); }
          return { get: () => e.v, set: v => { e.v = coerce(v, b.vT); }, ty: b.vT };
        }
        const i = toNum(iv);
        if (typeof b === 'string') {
          if (i < 0 || i >= b.length) throw this.err(`Index ${i} is outside the string (its size is ${b.length}). Valid indexes are 0 to ${b.length - 1}.`, n);
          return { get: () => new Ch(base.get().charCodeAt(i)), set: v => { const s = base.get(); base.set(s.slice(0, i) + String.fromCharCode(toNum(v)) + s.slice(i + 1)); }, ty: T('char') };
        }
        if (b && b.kind === 'ptr') {
          if (!b.target) throw this.err('This pointer is nullptr, so it can\'t be indexed.', n);
          if (b.target.kind !== 'vector') { if (i === 0) return this.derefLv(b, n); throw this.err('Indexing a pointer only works when it points into an array.', n); }
          return this.vecLv(b.target, (b.index || 0) + i, n);
        }
        if (b && (b.kind === 'vector' || b.kind === 'deque')) return this.vecLv(b, i, n);
        if (b && b.kind === 'struct') return yield* this.callMethod(b, 'operator[]', [{ k: 'value', v: iv }], n, base, true);
        throw this.err(`${describe(b)} can't be indexed with [ ].`, n);
      }
      case 'member': {
        const base = yield* this.evalL(n.o);
        const o = base.get();
        return this.memberLv(o, n);
      }
      case 'arrow': {
        const p = yield* this.eval(n.o);
        if (p && p.kind === 'iter') return this.memberLv(p.seq.get(p.i), n);
        if (!p || p.kind !== 'ptr') throw this.err(`-> works on pointers, but ${exprText(n.o)} is ${describe(p)}. Use . instead.`, n);
        if (!p.target) throw this.err(`${exprText(n.o)} is nullptr, so ${exprText(n.o)}->${n.name} has nothing to read. Check for nullptr first.`, n);
        if (p.target.freed) throw this.err(`${exprText(n.o)} points to memory that was already deleted (a dangling pointer).`, n);
        const t = p.target.kind === 'vector' && p.index != null ? p.target.items[p.index] : p.target instanceof Cell ? p.target.get() : p.target;
        return this.memberLv(t, n);
      }
      case 'unary':
        if (n.op === '*') {
          const p = yield* this.eval(n.e);
          if (p && p.kind === 'iter') return p.seq.lv(p.i, n);
          return this.derefLv(p, n);
        }
        if (n.op === '++' || n.op === '--') { const lv = yield* this.evalL(n.e); yield* this.incdec(lv, n.op, n); return lv; }
        break;
      case 'assign': { yield* this.eval(n); return yield* this.evalL(n.l); }
      case 'this': return { get: () => ({ kind: 'ptr', target: this.frame.thisObj }), set: () => {} };
      case 'call': {
        const v = yield* this.eval(n, true);
        if (v && v.get && v.set) return v;
        const c = new Cell(this.typeOfValue(v), v, 'temp'); return c;
      }
      case 'ternary': return truthy(yield* this.eval(n.c)) ? yield* this.evalL(n.a) : yield* this.evalL(n.b);
    }
    const v = yield* this.eval(n);
    return { get: () => v, set: () => { throw this.err(`Can't assign to ${exprText(n)}; it is not a variable.`, n); }, ty: this.typeOfValue(v), temp: true };
  }
  vecLv(vec, i, n) {
    if (!Number.isInteger(i) || i < 0 || i >= vec.items.length)
      throw this.err(vec.items.length ? `Index ${i} is out of range. The ${vec.fixed ? 'array' : 'vector'} has ${vec.items.length} element${vec.items.length === 1 ? '' : 's'}, so valid indexes are 0 to ${vec.items.length - 1}.` : `Index ${i} is out of range: the ${vec.fixed ? 'array' : 'vector'} is empty.`, n);
    return { get: () => vec.items[i], set: v => { vec.items[i] = coerce(v, vec.elT); }, ty: vec.elT, vec, i };
  }
  derefLv(p, n) {
    if (!p || p.kind !== 'ptr') throw this.err(`* follows a pointer, but ${exprText(n.e || n)} is ${describe(p)}.`, n);
    if (!p.target) throw this.err(`${exprText(n.e || n)} is nullptr, so there is nothing to follow.`, n);
    if (p.target.freed) throw this.err(`${exprText(n.e || n)} points to memory that was already deleted (a dangling pointer).`, n);
    if (p.target instanceof Cell || p.target.get) return p.target;
    if (p.target.kind === 'vector' && p.index != null) return this.vecLv(p.target, p.index, n);
    const obj = p.target;
    return { get: () => obj, set: v => { if (!v || v.kind !== 'struct') throw this.err('Can only assign a struct here.', n); for (const k in v.f) obj.f[k] = clone(v.f[k]); }, ty: T(obj.sname) };
  }
  memberLv(o, n) {
    if (o && o.kind === 'struct') {
      if (o.freed) throw this.err('This object was already deleted.', n);
      if (!(n.name in o.f)) {
        if (this.prog.structs.has(o.sname) && this.prog.structs.get(o.sname).methods.has(n.name)) return { get: () => ({ kind: 'method', obj: o, name: n.name }), set: () => {} };
        throw this.err(`${o.sname} has no member named '${n.name}'.`, n);
      }
      return this.fieldLv(o, n.name);
    }
    if (o && o.kind === 'iter' && (n.name === 'first' || n.name === 'second')) return this.memberLv(o.seq.get(o.i), n);
    throw this.err(`${exprText(n.o)} is ${describe(o)}, which has no member '${n.name}'.`, n);
  }
  *incdec(lv, op, n) {
    const v = lv.get();
    if (v && v.kind === 'iter') { lv.set(Object.assign({}, v, { i: v.i + (op === '++' ? 1 : -1) })); return; }
    if (v && v.kind === 'ptr' && v.target && v.target.kind === 'vector') { lv.set(Object.assign({}, v, { index: (v.index || 0) + (op === '++' ? 1 : -1) })); return; }
    if (typeof v === 'string' || isObj(v)) throw this.err(`${op} works on numbers, not on ${describe(v)}.`, n);
    lv.set(toNum(v) + (op === '++' ? 1 : -1));
  }

  /* Returns a value */
  *eval(n, wantLv) {
    switch (n.k) {
      case 'num': return n.v;
      case 'str': return n.v;
      case 'chr': return new Ch(n.v);
      case 'bool': return n.v;
      case 'null': return NULLPTR;
      case 'value': return n.v;
      case 'list': return { kind: 'list', items: yield* this.evalList(n.items) };
      case 'limit': {
        const nm = n.ty.name;
        const max = nm === 'long long' ? Number.MAX_SAFE_INTEGER : nm === 'double' ? Number.MAX_VALUE : nm === 'char' ? 127 : 2147483647;
        const min = nm === 'long long' ? Number.MIN_SAFE_INTEGER : nm === 'double' ? Number.MIN_VALUE : nm === 'char' ? -128 : -2147483648;
        if (n.which === 'max') return max;
        if (n.which === 'min') return min;
        if (n.which === 'lowest') return nm === 'double' ? -Number.MAX_VALUE : min;
        if (n.which === 'infinity') return Infinity;
        throw this.err('numeric_limits supports max(), min(), lowest() and infinity().', n);
      }
      case 'id': {
        const c = this.lookup(n.name);
        if (c) return c.get();
        const b = this.builtinValue(n.name);
        if (b !== undefined) return b;
        if (this.prog.funcs.has(n.name)) return { kind: 'fnref', name: n.name };
        throw this.err(`'${n.name}' was not declared. Check the spelling, or declare it before using it.`, n);
      }
      case 'this': return { kind: 'ptr', target: this.frame.thisObj };
      case 'index': case 'member': case 'arrow': { const lv = yield* this.evalL(n); return lv.get(); }
      case 'cmpobj': return { kind: 'cmpobj', greater: n.ty.name === 'greater' };
      case 'lambda': {
        const f = this.frame;
        const scopes = n.byValue ? f.scopes.map(s => { const m = new Map(); for (const [k, c] of s) m.set(k, new Cell(c.ty, clone(c.get()), k)); return m; }) : f.scopes.slice();
        return { kind: 'closure', fn: { name: 'lambda', ret: n.ret || T('auto'), params: n.params, body: n.body, line: n.line }, scopes, thisObj: f.thisObj };
      }
      case 'comma': yield* this.eval(n.a); return yield* this.eval(n.b);
      case 'ternary': return truthy(yield* this.eval(n.c)) ? yield* this.eval(n.a) : yield* this.eval(n.b);
      case 'cast': {
        const v = yield* this.eval(n.e);
        if (n.ty.ptr) return v;
        return coerce(v, n.ty);
      }
      case 'sizeof': {
        if (n.ty) return ({ int: 4, 'long long': 8, double: 8, char: 1, bool: 1 })[n.ty.name] || (n.ty.ptr ? 8 : 0);
        const v = yield* this.eval(n.e);
        if (v && v.kind === 'vector' && v.fixed) return v.items.length * (({ int: 4, 'long long': 8, double: 8, char: 1, bool: 1 })[v.elT.name] || 8);
        return typeof v === 'number' ? 4 : 8;
      }
      case 'construct': return yield* this.construct(n.ty, n.args, n);
      case 'new': {
        if (this.prog.structs.has(n.ty.name) && !n.ty.ptr) {
          const obj = yield* this.newStruct(this.prog.structs.get(n.ty.name), n.args || [], n, true, n.args && false);
          return { kind: 'ptr', target: obj };
        }
        const cell = new Cell(n.ty, n.args && n.args.length ? coerce(yield* this.eval(n.args[0]), n.ty) : (yield* this.defaultValue(n.ty)), 'heap');
        cell.heap = true; this.heap.push(cell);
        return { kind: 'ptr', target: cell };
      }
      case 'newarr': {
        const len = toNum(yield* this.eval(n.n));
        const arr = yield* this.makeArray(n.ty, [len], n.init);
        arr.heap = true; this.heap.push(arr);
        return { kind: 'ptr', target: arr, index: 0 };
      }
      case 'delete': {
        const p = yield* this.eval(n.e);
        if (!p || p.kind !== 'ptr') throw this.err('delete needs a pointer made with new.', n);
        if (!p.target) return undefined;
        if (p.target.freed) throw this.err(`${exprText(n.e)} was already deleted. Deleting it twice is a bug (double free).`, n);
        if (!p.target.heap) throw this.err(`${exprText(n.e)} does not point to memory made with new, so it can't be deleted.`, n);
        if (p.target.kind === 'struct' && this.prog.structs.get(p.target.sname) && this.prog.structs.get(p.target.sname).dtor) {
          yield* this.callFunction(this.prog.structs.get(p.target.sname).dtor, [], p.target, n, '~' + p.target.sname);
        }
        p.target.freed = true;
        return undefined;
      }
      case 'unary': {
        if (n.op === '&') {
          const lv = yield* this.evalL(n.e);
          const v = lv.get();
          if (v && v.kind === 'struct') return { kind: 'ptr', target: v };
          if (lv.vec) return { kind: 'ptr', target: lv.vec, index: lv.i };
          if (lv instanceof Cell) return { kind: 'ptr', target: lv };
          return { kind: 'ptr', target: lv };
        }
        if (n.op === '*') { const lv = yield* this.evalL(n); return lv.get(); }
        if (n.op === '++' || n.op === '--') { const lv = yield* this.evalL(n.e); yield* this.incdec(lv, n.op, n); return lv.get(); }
        const v = yield* this.eval(n.e);
        if (n.op === '!') return !truthy(v);
        if (n.op === '-') return -toNum(v);
        if (n.op === '+') return toNum(v);
        if (n.op === '~') return ~toNum(v);
        break;
      }
      case 'post': {
        const lv = yield* this.evalL(n.e);
        const old = lv.get();
        yield* this.incdec(lv, n.op, n);
        return old;
      }
      case 'assign': return yield* this.assign(n);
      case 'bin': return yield* this.binary(n);
      case 'call': return yield* this.call(n, wantLv);
    }
    throw this.err('This expression is not supported here.', n);
  }
  builtinValue(name) {
    switch (name) {
      case 'cout': case 'cerr': case 'clog': return OSTREAM;
      case 'cin': return ISTREAM;
      case 'endl': return ENDL;
      case 'fixed': return { kind: 'manip', fixed: true };
      case 'boolalpha': return { kind: 'manip', boolalpha: true };
      case 'hex': return { kind: 'manip', hex: true };
      case 'dec': return { kind: 'manip', hex: false };
      case 'INT_MAX': return 2147483647;
      case 'INT_MIN': return -2147483648;
      case 'LLONG_MAX': return Number.MAX_SAFE_INTEGER;
      case 'LLONG_MIN': return Number.MIN_SAFE_INTEGER;
      case 'string::npos': return -1;
      case 'npos': return -1;
      case 'M_PI': return Math.PI;
      case 'EOF': return -1;
    }
    return undefined;
  }
  *assign(n) {
    if (n.op === '=') {
      const lv = yield* this.evalL(n.l);
      let v = n.r.k === 'list' ? yield* this.fromList(lv.ty || this.typeOfValue(lv.get()), n.r.items, n) : yield* this.eval(n.r);
      if (lv.temp) throw this.err(`Can't assign to ${exprText(n.l)}; it is not a variable.`, n);
      if (lv.ty && lv.ty.isConst && !(lv instanceof Cell && lv.initializing)) throw this.err(`${exprText(n.l)} is const, so it can't be changed.`, n);
      if (lv.ty && this.prog.structs.has(lv.ty.name) && !lv.ty.ptr && v && v.kind === 'struct') {
        const op = this.prog.structs.get(lv.ty.name).methods.get('operator=');
        if (op) { yield* this.callFunction(op[0], [{ k: 'value', v }], lv.get(), n, 'operator='); return lv.get(); }
      }
      if (lv.ty && !lv.ty.ptr && this.prog.structs.has(lv.ty.name) && v && v.kind !== 'struct') v = yield* this.convert(v, lv.ty, n);
      if (v && v.kind === 'list') v = yield* this.fromList(lv.ty, v.items, n, true);
      try { lv.set(isObj(v) && v.kind !== 'ptr' && v.kind !== 'closure' && v.kind !== 'iter' ? clone(v) : v); }
      catch (e) { if (e instanceof CppError && e.line == null) e.line = n.line; throw e; }
      return lv.get();
    }
    const lv = yield* this.evalL(n.l);
    const r = yield* this.eval(n.r);
    const cur = lv.get();
    const op = n.op.slice(0, -1);
    if (typeof cur === 'string' && op === '+') { lv.set(cur + (r instanceof Ch ? r.toString() : typeof r === 'string' ? r : (() => { throw this.err('You can only add text or a char to a string. Use to_string(x) for numbers.', n); })())); return lv.get(); }
    if (cur && cur.kind === 'iter') { lv.set(Object.assign({}, cur, { i: cur.i + (op === '+' ? 1 : -1) * toNum(r) })); return lv.get(); }
    const fl = this.isFloatExpr(n.l) || this.isFloatExpr(n.r);
    lv.set(this.arith(op, cur, r, fl, n));
    return lv.get();
  }
  arith(op, a, b, fl, n) {
    const x = toNum(a), y = toNum(b);
    switch (op) {
      case '+': return x + y;
      case '-': return x - y;
      case '*': return fl ? x * y : intMul(x, y);
      case '/': if (!fl && Number.isInteger(x) && Number.isInteger(y)) { if (y === 0) throw this.err('Division by zero. Dividing an integer by 0 crashes a C++ program.', n); return Math.trunc(x / y); } return x / y;
      case '%': if (y === 0) throw this.err('Modulo by zero. x % 0 crashes a C++ program.', n); return fl ? x % y : Math.trunc(x) % Math.trunc(y);
      case '<<': return x << y;
      case '>>': return x >> y;
      case '&': return x & y;
      case '|': return x | y;
      case '^': return x ^ y;
    }
    throw this.err('Unknown operator ' + op, n);
  }
  *binary(n) {
    const op = n.op;
    if (op === '&&') return truthy(yield* this.eval(n.l)) && truthy(yield* this.eval(n.r));
    if (op === '||') return truthy(yield* this.eval(n.l)) || truthy(yield* this.eval(n.r));
    const a = yield* this.eval(n.l);
    if (op === '<<' && a === OSTREAM) { yield* this.print(n.r); return OSTREAM; }
    if (op === '>>' && a === ISTREAM) { const lv = yield* this.evalL(n.r); this.read(lv, n); return ISTREAM; }
    const b = yield* this.eval(n.r);
    if (a && a.kind === 'struct') {
      const def = this.prog.structs.get(a.sname);
      if (def && def.methods.has('operator' + op)) return yield* this.callFunction(def.methods.get('operator' + op)[0], [{ k: 'value', v: b }], a, n, 'operator' + op);
      if (def) { const fl = this.prog.funcs.get('operator' + op); if (fl) return yield* this.callFunction(fl[0], [{ k: 'value', v: a }, { k: 'value', v: b }], null, n, 'operator' + op); }
    }
    const fn = this.prog.funcs.get('operator' + op);
    if (fn && ((a && a.kind === 'struct') || (b && b.kind === 'struct'))) return yield* this.callFunction(fn[0], [{ k: 'value', v: a }, { k: 'value', v: b }], null, n, 'operator' + op);
    // strings
    if (typeof a === 'string' || typeof b === 'string') {
      if (op === '+') {
        const s = x => typeof x === 'string' ? x : x instanceof Ch ? x.toString() : (() => { throw this.err('You can only add text or a char to a string. Use to_string(x) for numbers.', n); })();
        return s(a) + s(b);
      }
      const c = cmpVals(typeof a === 'string' ? a : a instanceof Ch ? a.toString() : a, typeof b === 'string' ? b : b instanceof Ch ? b.toString() : b);
      return this.cmpResult(op, c, n);
    }
    // pointers and iterators
    if ((a && a.kind === 'ptr') || (b && b.kind === 'ptr')) {
      const pa = a && a.kind === 'ptr' ? a : (toNum(a) === 0 ? NULLPTR : null), pb = b && b.kind === 'ptr' ? b : (toNum(b) === 0 ? NULLPTR : null);
      if (op === '==' || op === '!=') { const eq = pa && pb && pa.target === pb.target && (pa.index || 0) === (pb.index || 0); return op === '==' ? eq : !eq; }
      if ((op === '+' || op === '-') && a.kind === 'ptr' && a.target && a.target.kind === 'vector') return { kind: 'ptr', target: a.target, index: (a.index || 0) + (op === '+' ? 1 : -1) * toNum(b) };
      throw this.err(`The operator ${op} doesn't work on pointers here.`, n);
    }
    if ((a && a.kind === 'iter') || (b && b.kind === 'iter')) {
      if (a.kind === 'iter' && b && b.kind === 'iter') {
        if (op === '-') return a.i - b.i;
        return this.cmpResult(op, a.i - b.i, n);
      }
      if (a.kind === 'iter' && (op === '+' || op === '-')) return Object.assign({}, a, { i: a.i + (op === '+' ? 1 : -1) * toNum(b) });
      throw this.err(`The operator ${op} doesn't work on iterators here.`, n);
    }
    if (a && a.kind === 'struct' && b && b.kind === 'struct' && (op === '==' || op === '!=' || op === '<' || op === '>' || op === '<=' || op === '>=') && a.sname === 'pair')
      return this.cmpResult(op, cmpVals(a, b), n);
    if (a && a.kind === 'vector' && b && b.kind === 'vector') return this.cmpResult(op, cmpVals(a, b), n);
    if (['==', '!=', '<', '>', '<=', '>='].includes(op)) return this.cmpResult(op, cmpVals(a, b), n);
    const fl = this.isFloatExpr(n.l) || this.isFloatExpr(n.r);
    let r = this.arith(op, a, b, fl, n);
    if (!fl && (op === '+' || op === '-' || op === '*')) {
      const lt = this.staticType(n.l), rt = this.staticType(n.r);
      const wide = (lt && lt.name === 'long long') || (rt && rt.name === 'long long');
      if (!wide && (r > 2147483647 || r < -2147483648)) r = r | 0; // int overflow wraps, like on real hardware
    }
    return r;
  }
  cmpResult(op, c, n) {
    switch (op) { case '==': return c === 0; case '!=': return c !== 0; case '<': return c < 0; case '>': return c > 0; case '<=': return c <= 0; case '>=': return c >= 0; }
    throw this.err(`The operator ${op} doesn't work on these values.`, n);
  }
  *print(node) {
    const v = yield* this.eval(node);
    if (v === ENDL) { this.out += '\n'; return; }
    if (v && v.kind === 'manip') { Object.assign(this.st, v); delete this.st.kind; return; }
    if (typeof v === 'string') { this.out += v; return; }
    if (v instanceof Ch) { this.out += v.toString(); return; }
    if (typeof v === 'boolean') { this.out += this.st.boolalpha ? String(v) : (v ? '1' : '0'); return; }
    if (typeof v === 'number') {
      const fl = this.isFloatExpr(node);
      if (this.st.hex && !fl && Number.isInteger(v)) { this.out += (v < 0 ? (v >>> 0) : v).toString(16); return; }
      this.out += fl || this.st.fixed && !Number.isInteger(v) ? fmtDouble(v, this.st) : (Number.isInteger(v) ? String(v) : fmtDouble(v, this.st));
      if (this.out.length > 200000) throw this.err('The program printed too much output.', node);
      return;
    }
    if (v && v.kind === 'ptr') { this.out += v.target ? '0x' + (0x1000 + ((v.target.id || 0) * 16)).toString(16).padStart(8, '0') : '0'; return; }
    if (v && v.kind === 'struct') {
      const fn = this.prog.funcs.get('operator<<');
      if (fn) { yield* this.callFunction(fn[0], [{ k: 'value', v: OSTREAM }, { k: 'value', v }], null, node, 'operator<<'); return; }
    }
    throw this.err(`cout can't print ${describe(v)} directly. Print its parts one by one, for example with a loop.`, node);
  }
  read(lv, n) {
    const rest = this.input.slice(this.inPos);
    const m = /^\s*(\S+)/.exec(rest);
    if (!m) { ISTREAM.fail = true; return; }
    const ty = lv.ty || this.typeOfValue(lv.get());
    let tok = m[1];
    if (ty.name === 'char') { const k = rest.search(/\S/); this.inPos += k + 1; lv.set(new Ch(rest.charCodeAt(k))); return; }
    if (ty.name === 'int' || ty.name === 'long long' || ty.name === 'double') {
      const num = ty.name === 'double' ? /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(tok) : /^[+-]?\d+/.exec(tok);
      if (!num) { ISTREAM.fail = true; return; }
      tok = num[0];
      this.inPos += m[0].length - m[1].length + tok.length;
      lv.set(Number(tok)); return;
    }
    this.inPos += m[0].length;
    lv.set(tok);
    void n;
  }

  /* Function and method calls */
  *call(n, wantLv) {
    const f = n.f;
    if (f.k === 'member' || f.k === 'arrow') {
      let objLv;
      if (f.k === 'arrow') {
        const p = yield* this.eval(f.o);
        if (p && p.kind === 'iter') { const t = p.seq.get(p.i); objLv = { get: () => t, set: () => {} }; }
        else {
          if (!p || p.kind !== 'ptr') throw this.err(`-> works on pointers, but ${exprText(f.o)} is ${describe(p)}.`, n);
          if (!p.target) throw this.err(`${exprText(f.o)} is nullptr, so you can't call ${f.name}() through it.`, n);
          if (p.target.freed) throw this.err(`${exprText(f.o)} points to deleted memory (a dangling pointer).`, n);
          objLv = this.derefLv(p, n);
        }
      } else objLv = yield* this.evalL(f.o);
      return yield* this.callMethod(objLv.get(), f.name, n.args, n, objLv, wantLv);
    }
    if (f.k === 'id') {
      const name = f.name;
      const local = this.lookup(name);
      if (local) {
        const v = local.get();
        if (v && v.kind === 'closure') return yield* this.callClosure(v, n.args, n);
        if (v && v.kind === 'fnref') return yield* this.callUser(v.name, n.args, n, wantLv);
        if (v && v.kind === 'struct') return yield* this.callMethod(v, 'operator()', n.args, n, local, wantLv);
        throw this.err(`${name} is not a function.`, n);
      }
      if (this.frame && this.frame.thisObj) {
        const def = this.prog.structs.get(this.frame.thisObj.sname);
        if (def && def.methods.has(name)) return yield* this.callMethod(this.frame.thisObj, name, n.args, n, null, wantLv);
      }
      if (this.prog.funcs.has(name)) return yield* this.callUser(name, n.args, n, wantLv);
      return yield* this.callBuiltin(name, n.args, n);
    }
    const callee = yield* this.eval(f);
    if (callee && callee.kind === 'closure') return yield* this.callClosure(callee, n.args, n);
    throw this.err(`${exprText(f)} is not a function.`, n);
  }
  *callUser(name, args, n, wantLv) {
    const fn = this.pickOverload(this.prog.funcs.get(name), args.length);
    if (!fn) throw this.err(`No version of ${name}() takes ${args.length} argument${args.length === 1 ? '' : 's'}.`, n);
    const r = yield* this.callFunction(fn, args, null, n, name);
    void wantLv;
    return r;
  }
  *callClosure(c, args, n) {
    const fr = yield* this.callFunction(c.fn, args, c.thisObj, n, 'lambda', c);
    return fr;
  }
  /* Call something callable with already-evaluated values (used by sort, priority_queue...) */
  *invoke(callee, vals, n) {
    const wrap = vals.map(v => ({ k: 'value', v }));
    if (callee.kind === 'closure') return yield* this.callFunction(callee.fn, wrap, callee.thisObj, n, 'lambda', callee);
    if (callee.kind === 'fnref') return yield* this.callUser(callee.name, wrap, n);
    if (callee.kind === 'cmpobj') return callee.greater ? cmpVals(vals[0], vals[1]) > 0 : cmpVals(vals[0], vals[1]) < 0;
    if (callee.kind === 'struct') return yield* this.callMethod(callee, 'operator()', wrap, n, null);
    throw this.err('This is not something that can be called.', n);
  }
  *less(a, b, cmp, n) {
    if (cmp) return truthy(yield* this.invoke(cmp, [a, b], n));
    if (a && a.kind === 'struct' && a.sname !== 'pair') {
      const def = this.prog.structs.get(a.sname);
      if (def && def.methods.has('operator<')) return truthy(yield* this.callFunction(def.methods.get('operator<')[0], [{ k: 'value', v: b }], a, n, 'operator<'));
      const fl = this.prog.funcs.get('operator<');
      if (fl) return truthy(yield* this.callFunction(fl[0], [{ k: 'value', v: a }, { k: 'value', v: b }], null, n, 'operator<'));
      throw this.err(`To sort ${a.sname} values, give a comparison: a lambda, or an operator< for ${a.sname}.`, n);
    }
    return cmpVals(a, b) < 0;
  }

  *callMethod(o, name, args, n, lv, wantLv) {
    const vals = [];
    const evalArgs = function* (self) { for (const a of args) vals.push(a.k === 'value' ? a.v : yield* self.eval(a)); };
    if (o && o.kind === 'struct' && o.sname !== 'pair') {
      const def = this.prog.structs.get(o.sname);
      const list = def && def.methods.get(name);
      if (!list) throw this.err(`${o.sname} has no member function ${name}().`, n);
      const fn = this.pickOverload(list, args.length);
      if (!fn) throw this.err(`${o.sname}::${name}() does not take ${args.length} argument${args.length === 1 ? '' : 's'}.`, n);
      if (o.freed) throw this.err('This object was already deleted.', n);
      return yield* this.callFunction(fn, args, o, n, o.sname + '::' + name);
    }
    if (typeof o === 'string') {
      yield* evalArgs(this);
      const s = o;
      switch (name) {
        case 'size': case 'length': return s.length;
        case 'empty': return s.length === 0;
        case 'push_back': lv.set(s + coerce(vals[0], T('char')).toString()); return undefined;
        case 'pop_back': if (!s.length) throw this.err('pop_back() on an empty string.', n); lv.set(s.slice(0, -1)); return undefined;
        case 'back': if (!s.length) throw this.err('back() on an empty string.', n); return wantLv ? { get: () => new Ch(lv.get().charCodeAt(lv.get().length - 1)), set: v => { const t = lv.get(); lv.set(t.slice(0, -1) + coerce(v, T('char')).toString()); }, ty: T('char') } : new Ch(s.charCodeAt(s.length - 1));
        case 'front': if (!s.length) throw this.err('front() on an empty string.', n); return new Ch(s.charCodeAt(0));
        case 'at': { const i = toNum(vals[0]); if (i < 0 || i >= s.length) throw this.err(`at(${i}) is out of range for a string of size ${s.length}.`, n); return new Ch(s.charCodeAt(i)); }
        case 'substr': { const p = toNum(vals[0] ?? 0); if (p > s.length) throw this.err(`substr(${p}) starts past the end of the string (size ${s.length}).`, n); return vals.length > 1 ? s.substr(p, toNum(vals[1])) : s.slice(p); }
        case 'find': { const t = vals[0] instanceof Ch ? vals[0].toString() : String(vals[0]); return s.indexOf(t, vals.length > 1 ? toNum(vals[1]) : 0); }
        case 'rfind': { const t = vals[0] instanceof Ch ? vals[0].toString() : String(vals[0]); return s.lastIndexOf(t); }
        case 'append': lv.set(s + (vals[0] instanceof Ch ? vals[0].toString() : vals[0])); return lv.get();
        case 'clear': lv.set(''); return undefined;
        case 'insert': { const p = toNum(vals[0]); lv.set(s.slice(0, p) + (vals[1] instanceof Ch ? vals[1].toString() : vals[1]) + s.slice(p)); return lv.get(); }
        case 'erase': { if (vals[0] && vals[0].kind === 'iter') { const i = vals[0].i; lv.set(s.slice(0, i) + s.slice(i + 1)); return undefined; } const p = toNum(vals[0] ?? 0); const len = vals.length > 1 ? toNum(vals[1]) : s.length; lv.set(s.slice(0, p) + s.slice(p + len)); return lv.get(); }
        case 'begin': return this.iterOf(lv, 0);
        case 'end': return this.iterOf(lv, s.length);
        case 'c_str': return s;
        case 'compare': return cmpVals(s, vals[0]);
      }
      throw this.err(`string has no member function ${name}() in this visualizer.`, n);
    }
    if (!o || !o.kind) throw this.err(`${describe(o)} has no member function ${name}().`, n);
    yield* evalArgs(this);
    const emptyErr = what => this.err(`${what}() was called on an empty ${o.kind.replace('_', ' ')}. Check empty() first.`, n);
    switch (o.kind) {
      case 'vector': case 'deque': {
        const it = o.items;
        switch (name) {
          case 'size': return it.length;
          case 'empty': return it.length === 0;
          case 'push_back': case 'emplace_back': if (o.fixed) throw this.err('An array has a fixed size; it has no push_back. Use vector.', n); it.push(vals.length > 1 ? yield* this.construct(o.elT, vals.map(v => ({ k: 'value', v })), n) : yield* this.convert(clone(vals[0]), o.elT, n)); return undefined;
          case 'push_front': case 'emplace_front': it.unshift(yield* this.convert(clone(vals[0]), o.elT, n)); return undefined;
          case 'pop_back': if (!it.length) throw emptyErr('pop_back'); it.pop(); return undefined;
          case 'pop_front': if (!it.length) throw emptyErr('pop_front'); it.shift(); return undefined;
          case 'back': if (!it.length) throw emptyErr('back'); return wantLv ? this.vecLv(o, it.length - 1, n) : it[it.length - 1];
          case 'front': if (!it.length) throw emptyErr('front'); return wantLv ? this.vecLv(o, 0, n) : it[0];
          case 'at': return wantLv ? this.vecLv(o, toNum(vals[0]), n) : this.vecLv(o, toNum(vals[0]), n).get();
          case 'clear': it.length = 0; return undefined;
          case 'resize': { const k = toNum(vals[0]); while (it.length > k) it.pop(); while (it.length < k) it.push(vals.length > 1 ? clone(vals[1]) : yield* this.defaultValue(o.elT)); return undefined; }
          case 'assign': { const k = toNum(vals[0]); it.length = 0; for (let i = 0; i < k; i++) it.push(coerce(clone(vals[1]), o.elT)); return undefined; }
          case 'reserve': case 'shrink_to_fit': return undefined;
          case 'begin': return this.iterOf(o, 0);
          case 'end': return this.iterOf(o, it.length);
          case 'rbegin': case 'rend': throw this.err('Reverse iterators are not supported here. Use reverse() or an index loop.', n);
          case 'insert': { const at = vals[0]; if (!at || at.kind !== 'iter') throw this.err('insert needs a position like v.begin() + 2.', n); it.splice(at.i, 0, coerce(clone(vals[1]), o.elT)); return this.iterOf(o, at.i); }
          case 'erase': { const a = vals[0]; if (!a || a.kind !== 'iter') throw this.err('erase needs a position like v.begin() + 2.', n); const b = vals[1]; if (a.i >= it.length) throw this.err('erase() was given the end position; there is no element there.', n); it.splice(a.i, b ? b.i - a.i : 1); return this.iterOf(o, a.i); }
          case 'swap': { const other = vals[0]; const tmp = o.items; o.items = other.items; other.items = tmp; return undefined; }
        }
        break;
      }
      case 'stack':
        switch (name) {
          case 'push': case 'emplace': o.items.push(yield* this.convert(clone(vals[0]), o.elT, n)); return undefined;
          case 'pop': if (!o.items.length) throw emptyErr('pop'); o.items.pop(); return undefined;
          case 'top': if (!o.items.length) throw emptyErr('top'); return wantLv ? this.vecLv(o, o.items.length - 1, n) : o.items[o.items.length - 1];
          case 'size': return o.items.length;
          case 'empty': return o.items.length === 0;
        }
        break;
      case 'queue':
        switch (name) {
          case 'push': case 'emplace': o.items.push(yield* this.convert(clone(vals[0]), o.elT, n)); return undefined;
          case 'pop': if (!o.items.length) throw emptyErr('pop'); o.items.shift(); return undefined;
          case 'front': if (!o.items.length) throw emptyErr('front'); return wantLv ? this.vecLv(o, 0, n) : o.items[0];
          case 'back': if (!o.items.length) throw emptyErr('back'); return o.items[o.items.length - 1];
          case 'size': return o.items.length;
          case 'empty': return o.items.length === 0;
        }
        break;
      case 'priority_queue':
        switch (name) {
          case 'push': case 'emplace': yield* this.pqPush(o, yield* this.convert(clone(vals[0]), o.elT, n)); return undefined;
          case 'pop': if (!o.items.length) throw emptyErr('pop'); yield* this.pqPop(o, n); return undefined;
          case 'top': if (!o.items.length) throw emptyErr('top'); return o.items[0];
          case 'size': return o.items.length;
          case 'empty': return o.items.length === 0;
        }
        break;
      case 'map': case 'unordered_map':
        switch (name) {
          case 'size': return o.entries.length;
          case 'empty': return o.entries.length === 0;
          case 'count': return this.mapFind(o, coerce(vals[0], o.kT)) ? 1 : 0;
          case 'contains': return !!this.mapFind(o, coerce(vals[0], o.kT));
          case 'find': { const k = coerce(vals[0], o.kT); const i = o.entries.findIndex(e => keyOf(e.k) === keyOf(k)); return this.iterOf(o, i < 0 ? o.entries.length : i); }
          case 'erase': { const k = vals[0] && vals[0].kind === 'iter' ? o.entries[vals[0].i].k : coerce(vals[0], o.kT); const i = o.entries.findIndex(e => keyOf(e.k) === keyOf(k)); if (i >= 0) { o.entries.splice(i, 1); o.index = null; return 1; } return 0; }
          case 'insert': case 'emplace': { const p = vals.length === 2 ? [vals[0], vals[1]] : vals[0] && vals[0].kind === 'struct' ? [vals[0].f.first, vals[0].f.second] : vals[0] && vals[0].kind === 'list' ? vals[0].items : null; if (!p) throw this.err('insert needs a {key, value} pair.', n); const k = coerce(p[0], o.kT); if (!this.mapFind(o, k)) this.mapSet(o, k, yield* this.convert(clone(p[1]), o.vT, n), true); return undefined; }
          case 'at': { const e = this.mapFind(o, coerce(vals[0], o.kT)); if (!e) throw this.err('at(): that key is not in the map.', n); return wantLv ? { get: () => e.v, set: v => { e.v = coerce(v, o.vT); }, ty: o.vT } : e.v; }
          case 'clear': o.entries.length = 0; o.index = null; return undefined;
          case 'begin': return this.iterOf(o, 0);
          case 'end': return this.iterOf(o, o.entries.length);
        }
        break;
      case 'set': case 'unordered_set': case 'multiset':
        switch (name) {
          case 'insert': case 'emplace': this.setInsert(o, coerce(clone(vals[0]), o.elT)); return undefined;
          case 'count': return o.items.filter(x => keyOf(x) === keyOf(coerce(vals[0], o.elT))).length;
          case 'contains': return o.items.some(x => keyOf(x) === keyOf(coerce(vals[0], o.elT)));
          case 'find': { const i = o.items.findIndex(x => keyOf(x) === keyOf(coerce(vals[0], o.elT))); return this.iterOf(o, i < 0 ? o.items.length : i); }
          case 'erase': { const k = vals[0] && vals[0].kind === 'iter' ? o.items[vals[0].i] : coerce(vals[0], o.elT); const before = o.items.length; if (o.kind === 'multiset' && !(vals[0] && vals[0].kind === 'iter')) o.items = o.items.filter(x => keyOf(x) !== keyOf(k)); else { const i = o.items.findIndex(x => keyOf(x) === keyOf(k)); if (i >= 0) o.items.splice(i, 1); } return before - o.items.length; }
          case 'size': return o.items.length;
          case 'empty': return o.items.length === 0;
          case 'clear': o.items.length = 0; return undefined;
          case 'begin': return this.iterOf(o, 0);
          case 'end': return this.iterOf(o, o.items.length);
        }
        break;
      case 'struct': // pair
        if (name === 'swap') { const t = o.f; o.f = vals[0].f; vals[0].f = t; return undefined; }
        break;
    }
    throw this.err(`${o.kind.replace('_', ' ')} has no member function ${name}() in this visualizer.`, n);
  }

  /* Containers */
  mapFind(m, k) { const key = keyOf(k); return m.entries.find(e => keyOf(e.k) === key) || null; }
  mapSet(m, k, v, insert) {
    const e = { k, v };
    if (m.kind === 'map') {
      let i = 0; while (i < m.entries.length && cmpVals(m.entries[i].k, k) < 0) i++;
      m.entries.splice(i, 0, e);
    } else m.entries.push(e);
    void insert;
    return e;
  }
  setInsert(s, x) {
    if (s.kind !== 'multiset' && s.items.some(y => keyOf(y) === keyOf(x))) return;
    if (s.kind === 'unordered_set') { s.items.push(x); return; }
    let i = 0; while (i < s.items.length && cmpVals(s.items[i], x) <= 0) i++;
    s.items.splice(i, 0, x);
  }
  /* priority_queue kept as a binary heap in an array, like std::priority_queue */
  *pqBefore(pq, a, b, n) { // true if a has lower priority than b
    if (pq.cmp) return truthy(yield* this.invoke(pq.cmp, [a, b], n));
    return pq.min ? cmpVals(a, b) > 0 : yield* this.less(a, b, null, n);
  }
  *pqPush(pq, x, n) {
    const h = pq.items; h.push(x);
    let i = h.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (yield* this.pqBefore(pq, h[p], h[i], n)) { [h[p], h[i]] = [h[i], h[p]]; i = p; } else break; }
  }
  *pqPop(pq, n) {
    const h = pq.items; const last = h.pop();
    if (!h.length) return;
    h[0] = last; let i = 0;
    for (;;) {
      const l = 2 * i + 1, r = l + 1; let m = i;
      if (l < h.length && (yield* this.pqBefore(pq, h[m], h[l], n))) m = l;
      if (r < h.length && (yield* this.pqBefore(pq, h[m], h[r], n))) m = r;
      if (m === i) break;
      [h[m], h[i]] = [h[i], h[m]]; i = m;
    }
  }
  iterOf(c, i) {
    if (c && (c.get && c.set) && typeof c.get() === 'string') { const lv = c; return { kind: 'iter', i, of: null, seq: { get: k => new Ch(lv.get().charCodeAt(k)), set: (k, v) => { const s = lv.get(); lv.set(s.slice(0, k) + coerce(v, T('char')).toString() + s.slice(k + 1)); }, len: () => lv.get().length, lv: k => ({ get: () => new Ch(lv.get().charCodeAt(k)), set: v => { const s = lv.get(); lv.set(s.slice(0, k) + coerce(v, T('char')).toString() + s.slice(k + 1)); }, ty: T('char') }) } }; }
    const self = this;
    if (c.kind === 'map' || c.kind === 'unordered_map') {
      return { kind: 'iter', i, of: c.id, seq: { get: k => { const e = c.entries[k]; if (!e) throw self.err('This iterator is at end(); there is no element there.'); return mapPair(c, e); }, set: () => {}, len: () => c.entries.length, lv: k => { const e = c.entries[k]; return { get: () => mapPair(c, e), set: () => {} }; } } };
    }
    return {
      kind: 'iter', i, of: c.id,
      seq: {
        get: k => { if (k < 0 || k >= c.items.length) throw self.err('This iterator is at end() or out of range; there is no element there.'); return c.items[k]; },
        set: (k, v) => { c.items[k] = coerce(v, c.elT); },
        len: () => c.items.length,
        lv: k => { if (k < 0 || k >= c.items.length) throw self.err('This iterator is at end() or out of range; there is no element there.'); return { get: () => c.items[k], set: v => { c.items[k] = coerce(v, c.elT); }, ty: c.elT }; }
      }
    };
  }
  /* Something a range-for can walk */
  iterate(coll, n) {
    const self = this;
    if (typeof coll === 'string') { const s = coll; return { length: () => s.length, at: i => ({ get: () => new Ch(s.charCodeAt(i)), set: () => {}, ty: T('char') }) }; }
    if (coll && (coll.kind === 'vector' || coll.kind === 'deque' || coll.kind.includes('set'))) return { length: () => coll.items.length, at: i => ({ get: () => coll.items[i], set: v => { coll.items[i] = coerce(v, coll.elT); }, ty: coll.elT }) };
    if (coll && (coll.kind === 'map' || coll.kind === 'unordered_map')) return { length: () => coll.entries.length, at: i => { const e = coll.entries[i]; const p = mapPair(coll, e); return { get: () => p, set: () => {}, ty: T('pair', [coll.kT, coll.vT]) }; } };
    if (coll && coll.kind === 'list') return { length: () => coll.items.length, at: i => ({ get: () => coll.items[i], set: () => {}, ty: self.typeOfValue(coll.items[i]) }) };
    throw this.err(`A range-for can't walk through ${describe(coll)}.`, n);
  }

  /* Library functions */
  *callBuiltin(name, args, n) {
    const raw = name;
    const lvArgs = new Set(['swap', 'getline']);
    if (lvArgs.has(raw)) {
      if (raw === 'swap') { const a = yield* this.evalL(args[0]), b = yield* this.evalL(args[1]); const t = a.get(); a.set(b.get()); b.set(t); return undefined; }
      if (raw === 'getline') {
        const lv = yield* this.evalL(args[1]);
        const rest = this.input.slice(this.inPos);
        if (!rest.length) { ISTREAM.fail = true; return ISTREAM; }
        const k = rest.indexOf('\n');
        const line = k < 0 ? rest : rest.slice(0, k);
        this.inPos += k < 0 ? rest.length : k + 1;
        lv.set(line.replace(/\r$/, '')); return ISTREAM;
      }
    }
    const vals = [];
    for (const a of args) vals.push(a.k === 'value' ? a.v : yield* this.eval(a));
    const num = i => toNum(vals[i]);
    const isF = args.some(a => a.k !== 'value' && this.isFloatExpr(a));
    switch (raw) {
      case 'min': case 'max': {
        let list = vals.length === 1 && vals[0] && vals[0].kind === 'list' ? vals[0].items : vals;
        if (list.length > 2 && list[2] && (list[2].kind === 'closure' || list[2].kind === 'cmpobj') && vals[0].kind !== 'list') {
          const lt = yield* this.less(list[1], list[0], list[2], n);
          return raw === 'min' ? (lt ? list[1] : list[0]) : (lt ? list[0] : list[1]);
        }
        let best = list[0];
        for (const x of list.slice(1)) { const c = cmpVals(x, best); if (raw === 'min' ? c < 0 : c > 0) best = x; }
        return best;
      }
      case 'abs': case 'fabs': case 'llabs': return Math.abs(num(0));
      case 'sqrt': return Math.sqrt(num(0));
      case 'cbrt': return Math.cbrt(num(0));
      case 'pow': return Math.pow(num(0), num(1));
      case 'floor': return Math.floor(num(0));
      case 'ceil': return Math.ceil(num(0));
      case 'round': return Math.round(num(0));
      case 'log': return Math.log(num(0));
      case 'log2': return Math.log2(num(0));
      case 'log10': return Math.log10(num(0));
      case 'exp': return Math.exp(num(0));
      case 'hypot': return vals.length > 2 ? Math.hypot(num(0), num(1), num(2)) : Math.hypot(num(0), num(1));
      case 'sin': return Math.sin(num(0));
      case 'cos': return Math.cos(num(0));
      case 'tan': return Math.tan(num(0));
      case 'asin': return Math.asin(num(0));
      case 'acos': return Math.acos(num(0));
      case 'atan': return Math.atan(num(0));
      case 'atan2': return Math.atan2(num(0), num(1));
      case 'fmod': return num(0) % num(1);
      case 'fmin': return Math.min(num(0), num(1));
      case 'fmax': return Math.max(num(0), num(1));
      case 'trunc': return Math.trunc(num(0));
      case 'gcd': case '__gcd': { let a = Math.abs(num(0)), b = Math.abs(num(1)); while (b) [a, b] = [b, a % b]; return a; }
      case 'lcm': { let a = Math.abs(num(0)), b = Math.abs(num(1)), x = a, y = b; while (y) [x, y] = [y, x % y]; return x ? a / x * b : 0; }
      case 'to_string': return isF ? toNum(vals[0]).toFixed(6) : String(vals[0] instanceof Ch ? vals[0].c : typeof vals[0] === 'boolean' ? (vals[0] ? 1 : 0) : vals[0]);
      case 'stoi': case 'stoll': case 'stol': case 'atoi': { const m = /^\s*[+-]?\d+/.exec(String(vals[0])); if (!m) throw this.err(`stoi("${vals[0]}"): that text is not a number.`, n); return Number(m[0]); }
      case 'stod': case 'stof': { const x = parseFloat(String(vals[0])); if (isNaN(x)) throw this.err(`stod("${vals[0]}"): that text is not a number.`, n); return x; }
      case 'isdigit': return /\d/.test(String.fromCharCode(num(0)));
      case 'isalpha': return /[A-Za-z]/.test(String.fromCharCode(num(0)));
      case 'isalnum': return /[A-Za-z0-9]/.test(String.fromCharCode(num(0)));
      case 'isspace': return /\s/.test(String.fromCharCode(num(0)));
      case 'isupper': return /[A-Z]/.test(String.fromCharCode(num(0)));
      case 'islower': return /[a-z]/.test(String.fromCharCode(num(0)));
      case 'tolower': return new Ch(String.fromCharCode(num(0)).toLowerCase().charCodeAt(0));
      case 'toupper': return new Ch(String.fromCharCode(num(0)).toUpperCase().charCodeAt(0));
      case 'make_pair': return { kind: 'struct', sname: 'pair', f: { first: clone(vals[0]), second: clone(vals[1]) }, id: newId(), ftypes: { first: this.typeOfValue(vals[0], args[0]), second: this.typeOfValue(vals[1], args[1]) } };
      case 'sort': case 'stable_sort': {
        const [a, b, cmp] = this.range(vals, n);
        const items = []; for (let i = a.i; i < b.i; i++) items.push(a.seq.get(i));
        const sorted = yield* this.mergeSort(items, cmp, n);
        for (let i = 0; i < sorted.length; i++) a.seq.set(a.i + i, sorted[i]);
        return undefined;
      }
      case 'reverse': { const [a, b] = this.range(vals, n); const items = []; for (let i = a.i; i < b.i; i++) items.push(a.seq.get(i)); items.reverse(); items.forEach((x, k) => a.seq.set(a.i + k, x)); return undefined; }
      case 'fill': { const [a, b] = this.range(vals, n); for (let i = a.i; i < b.i; i++) a.seq.set(i, clone(vals[2])); return undefined; }
      case 'iota': { const [a, b] = this.range(vals, n); let x = toNum(vals[2]); for (let i = a.i; i < b.i; i++) a.seq.set(i, x++); return undefined; }
      case 'accumulate': { const [a, b] = this.range(vals, n); let acc = vals[2]; for (let i = a.i; i < b.i; i++) { const x = a.seq.get(i); acc = typeof acc === 'string' ? acc + x : toNum(acc) + toNum(x); } return acc; }
      case 'count': { const [a, b] = this.range(vals, n); let c = 0; for (let i = a.i; i < b.i; i++) if (cmpVals(a.seq.get(i), vals[2]) === 0) c++; return c; }
      case 'count_if': { const [a, b] = this.range(vals, n); let c = 0; for (let i = a.i; i < b.i; i++) if (truthy(yield* this.invoke(vals[2], [a.seq.get(i)], n))) c++; return c; }
      case 'find': { const [a, b] = this.range(vals, n); for (let i = a.i; i < b.i; i++) if (cmpVals(a.seq.get(i), vals[2]) === 0) return Object.assign({}, a, { i }); return Object.assign({}, a, { i: b.i }); }
      case 'find_if': { const [a, b] = this.range(vals, n); for (let i = a.i; i < b.i; i++) if (truthy(yield* this.invoke(vals[2], [a.seq.get(i)], n))) return Object.assign({}, a, { i }); return Object.assign({}, a, { i: b.i }); }
      case 'max_element': case 'min_element': {
        const [a, b, cmp] = this.range(vals, n);
        if (a.i >= b.i) return Object.assign({}, a, { i: b.i });
        let best = a.i;
        for (let i = a.i + 1; i < b.i; i++) {
          const better = raw === 'max_element' ? yield* this.less(a.seq.get(best), a.seq.get(i), cmp, n) : yield* this.less(a.seq.get(i), a.seq.get(best), cmp, n);
          if (better) best = i;
        }
        return Object.assign({}, a, { i: best });
      }
      case 'lower_bound': case 'upper_bound': case 'binary_search': {
        const [a, b] = this.range(vals, n); let lo = a.i, hi = b.i;
        while (lo < hi) { const mid = (lo + hi) >> 1; const c = cmpVals(a.seq.get(mid), vals[2]); if (raw === 'upper_bound' ? c <= 0 : c < 0) lo = mid + 1; else hi = mid; }
        if (raw === 'binary_search') return lo < b.i && cmpVals(a.seq.get(lo), vals[2]) === 0;
        return Object.assign({}, a, { i: lo });
      }
      case 'distance': return vals[1].i - vals[0].i;
      case 'next': return Object.assign({}, vals[0], { i: vals[0].i + (vals.length > 1 ? num(1) : 1) });
      case 'prev': return Object.assign({}, vals[0], { i: vals[0].i - (vals.length > 1 ? num(1) : 1) });
      case 'begin': return vals[0].kind ? this.iterOf(vals[0], 0) : null;
      case 'end': return vals[0].kind ? this.iterOf(vals[0], vals[0].items ? vals[0].items.length : vals[0].entries.length) : null;
      case 'setprecision': return { kind: 'manip', prec: num(0) };
      case 'setw': return { kind: 'manip' };
      case 'printf': throw this.err('printf is not supported here. Use cout << ... instead.', n);
      case 'exit': throw this.err('exit() was called; the program stopped.', n);
      case 'rand': throw this.err('rand() is not supported here, because each run must give the same steps. Use fixed numbers.', n);
      case 'srand': case 'time': return 0;
    }
    throw this.err(`'${raw}' is not declared, or it is a library function this visualizer does not support.`, n);
  }
  range(vals, n) {
    const a = vals[0], b = vals[1];
    if (!a || a.kind !== 'iter' || !b || b.kind !== 'iter') {
      if (a && a.kind === 'ptr' && a.target && a.target.kind === 'vector' && b && b.kind === 'ptr') {
        const ia = this.iterOf(a.target, a.index || 0); const ib = this.iterOf(a.target, b.index || 0); return [ia, ib, vals[2]];
      }
      throw this.err('This needs a range like v.begin(), v.end().', n);
    }
    return [a, b, vals[2]];
  }
  *mergeSort(items, cmp, n) {
    if (items.length < 2) return items;
    const mid = items.length >> 1;
    const l = yield* this.mergeSort(items.slice(0, mid), cmp, n), r = yield* this.mergeSort(items.slice(mid), cmp, n);
    const out = []; let i = 0, j = 0;
    while (i < l.length && j < r.length) { if (yield* this.less(r[j], l[i], cmp, n)) out.push(r[j++]); else out.push(l[i++]); }
    return out.concat(l.slice(i), r.slice(j));
  }
}
function mapPair(m, e) {
  // A pair view of a map entry: first is the key, second the value (writes go to the map)
  const p = { kind: 'struct', sname: 'pair', f: {}, id: e.pid || (e.pid = newId()), ftypes: { first: m.kT, second: m.vT } };
  Object.defineProperty(p.f, 'first', { get: () => e.k, set: () => { throw new CppError('The key of a map entry is const; it can\'t be changed.'); }, enumerable: true });
  Object.defineProperty(p.f, 'second', { get: () => e.v, set: v => { e.v = v; }, enumerable: true });
  return p;
}
function zeroOf(ty) {
  if (ty.ptr) return NULLPTR;
  switch (ty.name) { case 'double': case 'int': case 'long long': return 0; case 'bool': return false; case 'char': return new Ch(0); case 'string': return ''; }
  return 0;
}
function intMul(x, y) { return x * y; }
function isLvalueNode(a) { return ['id', 'index', 'member', 'arrow'].includes(a.k) || (a.k === 'unary' && a.op === '*'); }
function exprText(n) {
  if (!n) return 'it';
  switch (n.k) {
    case 'id': return n.name;
    case 'member': return exprText(n.o) + '.' + n.name;
    case 'arrow': return exprText(n.o) + '->' + n.name;
    case 'index': return exprText(n.a) + '[' + exprText(n.i) + ']';
    case 'num': return String(n.v);
    case 'this': return 'this';
    case 'unary': return n.op + exprText(n.e);
    case 'call': return exprText(n.f) + '(…)';
    case 'bin': return exprText(n.l) + ' ' + n.op + ' ' + exprText(n.r);
  }
  return 'this value';
}

/* ---------------- Snapshots ---------------- */
/* A snapshot is plain data the visualizer can draw. Objects keep their id so
   the same node can be followed from step to step. */
function snapshot(I, line, note, error) {
  const heapRefs = new Map();
  const seen = new Set();
  const pending = [];
  const val = (v, ty) => {
    if (v === undefined || v === null) return { t: 'none' };
    if (typeof v === 'number') return { t: 'n', v, f: ty ? ty.name === 'double' : !Number.isInteger(v) };
    if (typeof v === 'boolean') return { t: 'b', v };
    if (typeof v === 'string') return { t: 's', v };
    if (v instanceof Ch) return { t: 'c', v: v.c };
    switch (v.kind) {
      case 'ptr': {
        if (!v.target) return { t: 'p', to: null };
        const tg = v.target;
        if (!(tg.kind === 'struct' && !tg.heap) && !seen.has(tg)) { seen.add(tg); pending.push(tg); }
        if (tg.kind === 'struct' && !tg.heap && !seen.has(tg)) { seen.add(tg); }
        return { t: 'p', to: tg.id, idx: v.index, freed: !!tg.freed };
      }
      case 'struct': {
        const o = { t: 'o', id: v.id, name: v.sname, f: {} };
        const def = I.prog.structs.get(v.sname);
        for (const k of Object.keys(v.f)) { const fd = def && def.fields.find(x => x.name === k); o.f[k] = val(v.f[k], fd ? fd.ty : (v.ftypes && v.ftypes[k])); }
        if (v.freed) o.freed = true;
        return o;
      }
      case 'vector': return { t: 'v', id: v.id, el: typeStr(v.elT), fixed: !!v.fixed, items: v.items.map(x => val(x, v.elT)) };
      case 'stack': case 'queue': case 'deque': return { t: v.kind, id: v.id, el: typeStr(v.elT), items: v.items.map(x => val(x, v.elT)) };
      case 'priority_queue': return { t: 'pq', id: v.id, el: typeStr(v.elT), min: v.min, items: v.items.map(x => val(x, v.elT)) };
      case 'map': case 'unordered_map': return { t: 'map', id: v.id, ordered: v.kind === 'map', k: typeStr(v.kT), vt: typeStr(v.vT), entries: v.entries.map(e => [val(e.k, v.kT), val(e.v, v.vT)]) };
      case 'set': case 'unordered_set': case 'multiset': return { t: 'set', id: v.id, ordered: v.kind !== 'unordered_set', el: typeStr(v.elT), items: v.items.map(x => val(x, v.elT)) };
      case 'iter': return { t: 'it', i: v.i, of: v.of };
      case 'closure': return { t: 'fn' };
      case 'fnref': return { t: 'fn' };
    }
    if (v instanceof Cell) return val(v.get(), v.ty);
    return { t: 'none' };
  };
  const varsOf = (scopes, skip) => {
    const out = [];
    scopes.forEach((s, depth) => {
      if (depth < (skip || 0)) return;
      for (const [name, cell] of s) {
        if (!cell || !cell.get) continue;
        let v; try { v = cell.get(); } catch (_) { continue; }
        out.push({ name, ty: typeStr(cell.ty || I.typeOfValue(v)), ref: !(cell instanceof Cell) || cell.name !== name, arr: !!cell.isArray, v: val(v, cell.ty), cellId: cell.id });
      }
    });
    return out;
  };
  const frames = I.frames.filter(f => !f.isGlobal && !f.hidden).map(f => ({
    id: f.id, name: f.name, line: f.line, params: f.params || [], thisId: f.thisObj ? f.thisObj.id : null,
    thisObj: f.thisObj && !f.thisObj.heap ? val(f.thisObj) : null,
    vars: varsOf(f.scopes, f.closureDepth)
  }));
  const globals = varsOf([I.globals]);
  // Heap objects: everything made with new (live or still pointed at), plus anything reachable
  const heap = {};
  const addHeap = obj => {
    if (heap[obj.id]) return;
    if (obj instanceof Cell) { heap[obj.id] = { t: 'cell', id: obj.id, ty: typeStr(obj.ty), v: val(obj.get(), obj.ty), freed: !!obj.freed, heap: !!obj.heap, name: obj.heap ? null : obj.name }; return; }
    heap[obj.id] = Object.assign(val(obj), { heap: !!obj.heap, freed: !!obj.freed });
  };
  for (const o of I.heap) if (!o.freed) { if (!seen.has(o)) { seen.add(o); pending.push(o); } }
  while (pending.length) addHeap(pending.shift());
  return { line, note, out: I.out, frames: frames.reverse(), globals, heap, error: error ? { msg: error.message, line: error.line, kind: error.kind } : null };
}

/* Entry point: parse and run, returning every recorded step */
function traceProgram(src, input) {
  OBJ_ID = 0;
  let prog;
  try { prog = new Parser(lex(src)).parseProgram(); }
  catch (e) {
    if (!(e instanceof CppError)) { console.error(e); e = new CppError('Could not read this code: ' + e.message, 1, 'syntax'); }
    return { ok: false, error: e, steps: [], prog: null };
  }
  const I = new Interp(prog, input, src);
  const res = I.run();
  return { ok: res.ok, error: res.error || null, steps: I.steps, prog };
}
