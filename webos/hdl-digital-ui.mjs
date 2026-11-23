let pendingDigital;
$('#synExport').addEventListener('click', async () => {
  const current = projectId;
  const version = revision();
  const generation = $('#gen').value;
  const files = [{name:designName(),src:sanitize(getDesign())},
    ...extraFiles().filter(file=>isVerilogName(file.name)).map(({name,src})=>({name,src:sanitize(src)}))];
  if (synSrc !== JSON.stringify({generation,files}) || !synCache.gates) {
    synInfo('Synthesize the current design in Gates mode before exporting.');
    return;
  }
  $('#synExport').disabled = true;
  try {
    const circuit = await engineJob('digital', {netlist:synCache.gates});
    if (current !== projectId || revision() !== version) return;
    const name = designName().replace(/\.[^.]+$/, '') + '.logic.json';
    pendingDigital = {name,bytes:new TextEncoder().encode(JSON.stringify(circuit,null,2)+'\n')};
    request = 'export';
  } catch (error) {
    if (error.name !== 'AbortError') synInfo(error.message);
  } finally {
    $('#synExport').disabled = false;
  }
});
window.wasmBindings.take_file_export = () => {
  const output = pendingDigital;
  pendingDigital = undefined;
  return output;
};
