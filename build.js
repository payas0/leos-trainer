/* Bundles the project into one self-contained HTML file.
   Run: node build.js

   dist/leos-trainer.html  a complete page — double-click it, email it, or
                           drop it on any static host
   dist/artifact.html      the same page without the document skeleton, for
                           hosts that supply their own <head>            */
const fs = require('fs');
const path = require('path');

const root = __dirname;
const ORDER = ['i18n', 'sets', 'venn', 'generate', 'steps-view', 'challenge', 'worksheet', 'app'];

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const js = ORDER
  .map((n) => fs.readFileSync(path.join(root, 'src', n + '.js'), 'utf8'))
  .join('\n\n');

const style = '<style>\n' + css + '\n</style>';
const script = '<script>\n' + js + '\n</script>';

const fontLink = html.match(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis[^>]*>/)[0];
const title = html.match(/<title>([^<]*)<\/title>/)[1];
const body = html.match(/<body>([\s\S]*?)<\/body>/)[1]
  .replace(/\n?\s*<script src="src\/[^"]+"><\/script>/g, '');

const standalone = html
  .replace('<link rel="stylesheet" href="styles.css">', style)
  .replace(/\n?\s*<script src="src\/[^"]+"><\/script>/g, '')
  .replace('</body>', script + '\n</body>');

const artifact = [
  '<title>' + title + '</title>',
  fontLink,
  style,
  body.trim(),
  script
].join('\n');

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'leos-trainer.html'), standalone);
fs.writeFileSync(path.join(root, 'dist', 'artifact.html'), artifact);

for (const f of ['leos-trainer.html', 'artifact.html']) {
  const size = fs.statSync(path.join(root, 'dist', f)).size;
  console.log(f.padEnd(22) + (size / 1024).toFixed(1) + ' KB');
}
