import {readFile} from 'node:fs/promises';
import path from 'node:path';
import Ajv from 'ajv';
import ajvErrors from 'ajv-errors';
import standaloneCode from 'ajv/dist/standalone/index.js';
import JSON5 from 'json5';
import {build} from 'esbuild';

export async function buildRenderer(dependencies, output) {
  const schema = JSON5.parse(await readFile(path.join(dependencies,'netlistsvg/lib/yosys.schema.json5'),'utf8'));
  const ajv = new Ajv({allErrors:true, strict:false, code:{source:true}});
  ajvErrors(ajv);
  const validator = standaloneCode(ajv, ajv.compile(schema));
  const resolveDir = path.dirname(dependencies);
  await build({
    stdin:{
      contents: [
        "import {render as renderSchematic} from 'netlistsvg';",
        "import digitalSkin from 'netlistsvg/lib/default.svg';",
        "import validate from 'yosys-schema';",
        'globalThis.netlistsvg = {digitalSkin,render(skin,netlist) {',
        "  if (!validate(netlist)) throw Error('Invalid Yosys netlist: ' + JSON.stringify(validate.errors));",
        '  return renderSchematic(skin,netlist);',
        '}};',
      ].join('\n'),
      resolveDir,
    },
    outfile:path.join(output,'netlistsvg.bundle.js'),
    loader:{'.svg':'text'},
    format:'iife',
    platform:'browser',
    bundle:true,
    plugins:[{
      name:'netlistsvg-browser-inputs',
      setup(builder) {
        builder.onResolve({filter:/^(elkjs|yosys-schema)$/}, ({path}) => ({path,namespace:'netlistsvg-input'}));
        builder.onLoad({filter:/.*/,namespace:'netlistsvg-input'}, ({path}) => ({
          contents:path === 'elkjs' ? 'module.exports = globalThis.ELK;' : validator,
          resolveDir,
        }));
      },
    }],
  });
}
