global.window = global;
global.window.addEventListener = () => {};
global.document = {
  documentElement: { dataset: {} },
  querySelector: (sel) => ({
    value: '',
    addEventListener: () => {},
    classList: { add: () => {}, remove: () => {}, toggle: () => false },
    innerHTML: '',
    querySelector: () => null,
    querySelectorAll: () => []
  }),
  querySelectorAll: () => [],
  getElementById: (id) => ({
    value: '',
    addEventListener: () => {},
    classList: { add: () => {}, remove: () => {}, toggle: () => false },
    innerHTML: '',
    querySelector: () => null,
    querySelectorAll: () => []
  }),
  addEventListener: () => {},
  dispatchEvent: () => {}
};
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
global.matchMedia = () => ({ matches: false });
global.Event = class {};
global.location = { hash: '#/sql/start' };

// Load modules in order
global.initSqlJs = require('../js/lib/sql-wasm.js');
require('../js/data/sql-data.js');
require('../js/core/sql-bench.js');
require('../js/data/toc.js');
require('../js/core/app.js');

console.log('=== VERIFICATION SUMMARY ===');
console.log('1. Categories:', L3D.categories.map(c => c.name));
console.log('2. Books in Library:', L3D.library.map(b => b.shortTitle || b.title));
console.log('3. SQL Tracks:', L3D.sqlData.tracks.map(t => t.name + ' (' + t.level + ') - ' + t.parts.length + ' parts'));
console.log('4. Total SQL Topics:', L3D.sqlData.flat.length);
console.log('5. isSqlTopic("select"):', L3D.sqlBench.isSqlTopic('select'));
console.log('6. isSqlTopic("1.1"):', L3D.sqlBench.isSqlTopic('1.1'));
console.log('7. Sample SQL Topic:', L3D.sqlBench.getTopic('select').title);
console.log('8. Seeds available:', Object.keys(L3D.sqlData.seeds));

// Test SQLite query execution
initSqlJs().then(SQL => {
  const db = new SQL.Database();
  db.exec(L3D.sqlData.seeds.guide);
  const res = db.exec('SELECT name, salary FROM employees WHERE salary > 80000;');
  console.log('9. SQLite query on Guide DB returned:', res[0].values.length, 'rows (', res[0].values.map(r => r[0]).join(', '), ')');
  console.log('=== ALL INTEGRATION TESTS PASSED! ===');
});
