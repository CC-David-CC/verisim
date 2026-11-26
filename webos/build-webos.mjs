import {cp, mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {buildRenderer} from './build-renderer.mjs';
import {buildView} from './viewer-transform.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const upstream = path.dirname(here);
const dependencies = path.join(here, 'node_modules');
if (process.argv.length !== 5) {
  throw Error('Provide a new output directory and the Icarus WASM directory and source archive.');
}
const output = path.resolve(process.argv[2]);
const engine = path.resolve(process.argv[3]);
const sourceArchive = path.resolve(process.argv[4]);
const read = filename => readFile(path.join(here, filename), 'utf8');

const view = buildView(await read('../index.html'), {
  run:await read('run-view.mjs'),
  synthesis:await read('synthesis-view.mjs'),
  tail:await read('workspace-tail.mjs'),
  worker:await read('engine-jobs.mjs'),
  digital:await read('hdl-digital-ui.mjs'),
  style:await read('appearance.css'),
});

await mkdir(output);
async function copy(input, name) {
  const destination = path.join(output, name);
  await mkdir(path.dirname(destination), {recursive:true});
  await cp(input, destination);
}
for (const [name, contents] of Object.entries({
  'index.html':view.html,
  'app.mjs':view.app,
  'engine.worker.mjs':view.worker,
})) await writeFile(path.join(output, name), contents);
for (const name of ['project.mjs','worker-client.mjs']) {
  await copy(path.join(here, name), name);
}
for (const name of ['ivlpp','ivl','vvp']) {
  for (const ext of ['.js','.wasm']) await copy(path.join(engine, name + ext), name + ext);
}
await copy(path.join(upstream,'elk.bundled.js'), 'elk.bundled.js');
await buildRenderer(dependencies, output);
await build({
  entryPoints:[path.join(here,'digital-handoff.mjs')],
  outfile:path.join(output,'digital-handoff.mjs'),
  bundle:true, format:'esm', platform:'browser',
});
for (const [source, name] of Object.entries({
  'lib/codemirror.css':'codemirror.min.css',
  'lib/codemirror.js':'codemirror.min.js',
  'mode/verilog/verilog.js':'mode/verilog/verilog.min.js',
})) await copy(path.join(dependencies,'codemirror',source), 'vendor/editor/' + name);
await copyNotices();
for (const filename of ['bundle.js','yosys.core.wasm','yosys.core2.wasm',
                       'yosys.core3.wasm','yosys.core4.wasm','yosys-resources.0.tar']) {
  await copy(path.join(dependencies, '@yowasp/yosys/gen', filename), 'vendor/yosys/' + filename);
}
async function copyNotices() {
  await copy(path.join(upstream,'LICENSE'), 'notices/VeriSim-GPL-2.0.txt');
  await copy(path.join(upstream,'README.md'), 'notices/VeriSim-README.md');
  await copy(path.join(dependencies,'yosys2digitaljs/LICENSE'), 'notices/yosys2digitaljs-BSD-2.txt');
  await copy(path.join(dependencies,'netlistsvg/LICENSE'), 'notices/netlistsvg-MIT.txt');
  await copy(path.join(dependencies,'codemirror/LICENSE'), 'notices/CodeMirror-MIT.txt');
  await copy(path.join(here,'NOTICE.md'), 'notices/NOTICE.md');
  await copy(sourceArchive, 'notices/iverilog-c7530db-source.tar.gz');
  await copy(path.join(upstream,'build/build.sh'), 'notices/icarus-build.sh');
  await copy(path.join(upstream,'build/iverilog-wasm.patch'), 'notices/iverilog-wasm.patch');
}
