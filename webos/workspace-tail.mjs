let projectId = 0;
let request;
const revision = () => {
  syncActive();
  return sourceRevision($('#gen').value, files);
};
let savedRevision = revision();

function clearResults() {
  cancelEngines();
  pendingDigital = undefined;
  clearCon();
  lastVCD = null;
  WD = null;
  selOrder = [];
  $('#dlvcd').style.display = 'none';
  $('#siglist').style.display = 'none';
  $('#hsplit').style.display = 'none';
  $('#wavearea').textContent = 'Run a simulation to see waveforms.';
  synSrc = '';
  synCache = {};
  synActivated = false;
  synEmpty('Select Synthesize to inspect the design.');
  synInfo('');
  show('console');
  status('Engine ready');
}

window.wasmBindings = {
  workspace_ready:() => true,
  project_identity:() => String(projectId),
  project_dirty:() => revision() !== savedRevision,
  take_file_request:() => {
    const action = request;
    request = undefined;
    return action;
  },
  open_project(_name, bytes) {
    let project;
    try {
      project = decodeProject(bytes);
    } catch {
      return false;
    }
    clearResults();
    ++projectId;
    files = project.files;
    active = 0;
    $('#gen').value = project.generation;
    if (ED) ED.setOption('mode', isVerilogName(files[0].name) ? 'verilog' : null);
    edSet(files[0].src);
    renderTabs();
    savedRevision = revision();
    return true;
  },
  project_snapshot() {
    const snapshot = revision();
    return {bytes:encodeProject(snapshot), revision:snapshot};
  },
  project_saved(snapshot) {
    savedRevision = snapshot;
    return revision() === snapshot;
  },
};

window.addEventListener('keydown', event => {
  if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
  switch (event.key.toLowerCase()) {
    case 's':
      request = event.shiftKey ? 'save-as' : 'save';
      break;
    case 'o':
      request = 'open';
      break;
    default:
      return;
  }
  event.preventDefault();
}, true);

status('Engine ready');
