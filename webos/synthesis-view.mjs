let synMode = 'gates', synActivated = false, synBusy = false, synSrc = '', synCache = {};
const synInfo = text => { $('#synstat').textContent = text; };
const synEmpty = html => { $('#synarea').innerHTML = '<div class="empty">' + html + '</div>'; };

async function synthesize(mode) {
  synActivated = true;
  if (synBusy) return;
  const source = sanitize(getDesign());
  if (!source.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').trim()) {
    synEmpty('Write a design module first.');
    return;
  }
  const files = [{name:designName(),src:source}, ...extraFiles().filter(f=>isVerilogName(f.name))
    .map(({name,src}) => ({name,src:sanitize(src)}))];
  const generation = $('#gen').value;
  const key = JSON.stringify({generation,files});
  if (key !== synSrc) {
    synSrc = key;
    synCache = {};
  }
  if (synCache[mode]) {
    await renderNetlist(synCache[mode], mode);
    return;
  }
  const current = projectId, version = revision();
  synBusy = true;
  $('#synRun').disabled = true;
  try {
    const netlist = await engineJob('synthesize', {files,generation,mode}, synInfo);
    if (current !== projectId) return;
    if (version !== revision()) {
      synInfo('Source changed. Synthesize the current design.');
      return;
    }
    synCache[mode] = netlist;
    await renderNetlist(netlist, mode);
  } catch (error) {
    if (error.name !== 'AbortError') {
      synEmpty('Synthesis error<br><pre>' + escapeHtml(error.message) + '</pre>');
      synInfo('');
    }
  } finally {
    synBusy = false;
    $('#synRun').disabled = false;
  }
}
