// Builds install.html from gbf.min.js and gbfr.min.js:
//   npx terser gbf.js -c passes=2,unsafe=true -m -o gbf.min.js
//   npx terser gbfr.js -c passes=2,unsafe=true -m -o gbfr.min.js
//   node build.js
const fs = require('fs'), dir = __dirname;
const js = f => 'javascript:' + fs.readFileSync(dir + '/' + f, 'utf8').trim();
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const tpl = fs.readFileSync(dir + '/install.template.html', 'utf8');
fs.writeFileSync(dir + '/install.html', tpl
  .replace('__CODE__', () => esc(js('gbf.min.js')))
  .replace('__CODE_FB__', () => esc(js('gbfr.min.js'))));
