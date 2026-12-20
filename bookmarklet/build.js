// Builds bookmarklet/install.html from gbf.min.js (run: npx terser gbf.js -c -m -o gbf.min.js && node build.js)
const fs = require('fs'), dir = __dirname;
const code = 'javascript:' + fs.readFileSync(dir + '/gbf.min.js', 'utf8').trim();
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const tpl = fs.readFileSync(dir + '/install.template.html', 'utf8');
fs.writeFileSync(dir + '/install.html', tpl.replace('__CODE__', () => esc(code)));
