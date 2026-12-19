'use strict'

async function build() {
  const fs = require('node:fs')
  const esbuild = require('esbuild')
  const debug = ['qa','touchqa'].includes(process.argv[2])
  const webmobile = ['webmobile','touchqa'].includes(process.argv[2])
  const target = debug ? webmobile ? 'qa/touch.html' : 'qa/qa.html' : webmobile ? 'dist/touch.html' : 'dist/京都大学模拟器.html'
  const tag = debug ? '本地测试' : '自由选修 · 第一学年'
  const read = name => fs.readFileSync(name, 'utf8')
  const escape = value => value.replace(/<\/script/gi, '<\\/script')
  const styles = ['src/practice.css','src/display.css','src/touch.css','src/elective.css','src/electiveStudy.css','src/electivePeople.css','src/year.css'].map(read).join('\n')
  const terms = fs.readdirSync('licenses').filter(f => f.endsWith('.txt')).sort()
  const notices = [read('CREDITS.txt'), ...terms.map(f =>
    'licenses/' + f + '\n\n' + read('licenses/' + f)
  )].join('\n\n')
  const js = (await esbuild.build({
    entryPoints: ['src/main.js'], bundle: true, minify: true, write: false,
    plugins: [require('./light-packing.cjs'), ...(webmobile ? [require('./mobile-textures.cjs')] : [])],
    target: 'es2021', external: ['node:module'], legalComments: 'none',
    define: {'globalThis.process':'undefined', DEBUG: String(debug)}
  })).outputFiles[0].text
  const html = read('index.html')
    .replace('</style>', () => styles + '\n</style>')
    .replace(/<title>.*?<\/title>/, '<meta name="release" content="' + tag + '"><title>京都大学模拟器 · ' + tag + '</title>')
    .replace('<!--game-->', () => '<script>' + escape(js) + '</script>')
    .replace('</body>', () => '<script type="text/plain" id="credits">' + escape(notices) + '</script></body>')
  fs.mkdirSync(debug ? 'qa' : 'dist', {recursive:true})
  if (!debug) fs.writeFileSync('dist/素材来源与许可.txt', notices)
  fs.writeFileSync(target, html)
  console.log(target, fs.statSync(target).size, 'bytes')
}

build().catch(error=>{console.error(error);process.exitCode=1})
