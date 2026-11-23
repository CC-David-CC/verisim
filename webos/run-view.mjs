async function run() {
  const button = $('#run');
  if (button.disabled) return;
  button.disabled = true;
  clearCon();
  $('#dlvcd').style.display = 'none';
  const previous = WD ? selOrder.map(id => WD.vars[id]?.name).filter(Boolean) : [];
  curT = null;
  view0 = 0;
  viewSpan = null;
  const current = projectId;
  const version = revision();
  const generation = $('#gen').value;
  try {
    status('Starting simulation…');
    for (const command of cmdLines()) log('$ ' + command, 'sys');
    const design = getDesign(), testbench = getTB();
    const extra = extraFiles().map(({name,src}) => ({name,src:sanitize(src)}));
    const result = await engineJob('simulate', {
      files:[{name:designName(),src:sanitize(design)},{name:tbName(),src:sanitize(testbench)}],
      extra,
      generation,
    }, stage => status(stage));
    if (current !== projectId) return;
    if (version !== revision()) {
      status('Source changed. Run the current project.');
      return;
    }
    if (result.failed) {
      log(result.diagnostics || 'Compilation failed.', 'err');
      status('Compile error');
      show('console');
      return;
    }
    if (result.diagnostics.trim()) log(result.diagnostics, 'warn');
    log(result.out.trim() ? result.out : '(no console output)', result.out.trim() ? 'out' : 'sys');
    lastVCD = result.vcd || null;
    if (lastVCD) {
      WD = parseVCD(lastVCD);
      const names = new Map(WD.order.map(id => [WD.vars[id].name,id]));
      selOrder = previous.map(name => names.get(name)).filter(Boolean);
      buildSigList();
      renderWave();
      $('#dlvcd').style.display = 'inline';
    } else {
      WD = null;
      selOrder = [];
      $('#siglist').style.display = 'none';
      $('#hsplit').style.display = 'none';
      $('#wavearea').textContent = 'Run a testbench with $dumpfile and $dumpvars to see waveforms.';
    }
    const timing = Object.entries(result.times).map(([k,v]) => k + '=' + v.toFixed(1)).join(' ');
    log('Engine timings (ms): ' + timing, 'sys');
    status('Done', true);
  } catch (error) {
    if (error.name !== 'AbortError') {
      log('Engine error: ' + error.message, 'err');
      status('Simulation failed');
      show('console');
    }
  } finally {
    button.disabled = false;
  }
}
