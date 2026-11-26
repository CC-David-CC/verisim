export function buildView(source, workspace) {
  const start = source.indexOf('<script type="module">');
  const stop = source.indexOf('</script>', start);
  if (start === -1 || stop === -1) throw Error('VeriSim bootstrap was not found.');
  let html = source.slice(0, start) + '<script type="module" src="./app.mjs"></script>' + source.slice(stop + 9);
  html = html.replace(/https:\/\/cdnjs.cloudflare.com\/ajax\/libs\/codemirror\/5\.65\.16\//g, 'vendor/editor/');
  html = html.replace(/^\s*<link [^>\n]*fonts\.googleapis\.com[^>\n]*>\n/gm, '')
             .replace(/^\s*<link [^>\n]*fonts\.gstatic\.com[^>\n]*>\n/gm, '')
             .replace(/^\s*<button id="urlBtn"[^\n]*\n/m, '')
             .replace('title="Language generation"', 'title="Language mode (supported features)"');
  html = html.replace('<button id="synRun">Synthesize</button>',
    '<button id="synRun">Synthesize</button><button id="synExport">Save for Digital Logic</button>');
  html = html.replace('</head>', () => '<style>\n' + workspace.style + '\n</style>\n</head>');
  const script = source.slice(start + '<script type="module">'.length, stop);
  function range(from, to) {
    const a = script.indexOf(from);
    const b = script.indexOf(to, a + from.length);
    if (a === -1 || b === -1) throw Error('Missing VeriSim source boundary: ' + from);
    return script.slice(a, b);
  }
  const worker = range('import initIvlpp', 'const $ =')
    + range('const ivlConf=', 'let lastVCD=') + '\n' + workspace.worker;
  let app = range('const $ =', '/* ---------- shareable links:');
  app = app.replace(range('/* ---------- engine ---------- */', 'let lastVCD='), '');
  app = app.replace('const total=Math.max(560, waveArea.clientWidth-4);',
    "const minimum = Number.parseFloat(getComputedStyle(waveArea).getPropertyValue('--wave-min-width'));\n" +
    '  const total = Math.max(minimum || 560, waveArea.clientWidth - 4);');
  app = app.replace(range('async function run(){', '/* ---------- tabs & links ---------- */'), workspace.run + '\n');
  app = app.replace(range("let yosysRun=null", 'async function renderNetlist'), workspace.synthesis + '\n');
  const cleanName = range('function cleanName', 'function addFile');
  app = app.replace(cleanName,
    "function cleanName(value) {\n  const name = String(value || '').trim();\n  if (validSourceName(name)) return name;\n  if (name) status('Use a file name with letters, numbers, dots, dashes or underscores.');\n  return '';\n}\n");
  return {
    html,
    worker,
    app:"import {cancelEngines, engineJob} from './worker-client.mjs';\n" +
      "import {decodeProject, encodeProject, sourceRevision, validSourceName} from './project.mjs';\n" +
      app + '\n' + workspace.tail + '\n' + workspace.digital,
  };
}
