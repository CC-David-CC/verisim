const MAX_RESULT_BYTES = 16 * 1024 * 1024;
const SYNTHESIS = {
  gates:'synth -auto-top -flatten; delete t:$scopeinfo; abc -g AND,OR; opt_clean; write_json out.json',
  rtl:'prep -auto-top; write_json out.json',
};
const stage = text => postMessage({stage:text});

async function simulation({files, extra, generation}) {
  stage('Preprocessing…');
  let start = performance.now();
  const source = await preprocessAll(files, extra);
  const preprocess = performance.now() - start;

  stage('Compiling…');
  start = performance.now();
  const compiled = await compile(source, generation);
  const compileTime = performance.now() - start;
  const diagnostics = compiled.err.split('\n')
    .filter(line => !/system\.vpi|dynamic linking not enabled/.test(line)).join('\n');
  if (!compiled.vvp) return {diagnostics, failed:true};

  stage('Simulating…');
  start = performance.now();
  const result = await simulate(compiled.vvp, extra);
  if (result.vcd?.length > MAX_RESULT_BYTES) throw Error('The VCD exceeds 16 MiB. Shorten the simulation.');
  return {...result, diagnostics,
          times:{preprocess, compile:compileTime, simulate:performance.now() - start}};
}

async function synthesis({files, generation, mode}) {
  stage('Loading Yosys…');
  const {runYosys} = await import('./vendor/yosys/bundle.js');
  stage('Synthesizing…');
  const inputs = Object.fromEntries(files.map(({name,src}) => [name, new TextEncoder().encode(src)]));
  let diagnostics = '';
  const collect = data => {
    if (diagnostics.length > 30000) return;
    diagnostics += typeof data === 'string' ? data : new TextDecoder().decode(data);
  };
  const read = (generation === '2005' ? 'read_verilog ' : 'read_verilog -sv ') + files[0].name;
  let output;
  try {
    output = await runYosys(['-q','-p',read + '; ' + SYNTHESIS[mode]], inputs,
                           {stderr:collect, stdout:collect});
  } catch (error) {
    throw Error(diagnostics.trim() || error.message);
  }
  const raw = output?.['out.json'];
  if (!raw || raw.length > MAX_RESULT_BYTES) throw Error('Yosys produced no supported netlist.');
  return JSON.parse(typeof raw === 'string' ? raw : new TextDecoder().decode(raw));
}

async function digital({netlist}) {
  const {digitalLogicCircuit} = await import('./digital-handoff.mjs');
  return digitalLogicCircuit(netlist);
}

self.onmessage = async ({data:{kind,input}}) => {
  try {
    const run = {simulate:simulation, synthesize:synthesis,digital}[kind];
    const result = await run(input);
    postMessage({result});
  } catch (error) {
    postMessage({error:error?.message || String(error)});
  }
};
