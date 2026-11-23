const active = new Set();

export function engineJob(kind, input, progress) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./engine.worker.mjs', import.meta.url), {type:'module'});
    const timeout = setTimeout(() => end(Error('The engine exceeded the time limit.')),
                               kind === 'simulate' ? 20000 : 90000);
    function end(error, result) {
      clearTimeout(timeout);
      active.delete(end);
      worker.terminate();
      if (error) reject(error);
      else resolve(result);
    }
    active.add(end);
    worker.onmessage = ({data}) => {
      if (data.stage) progress?.(data.stage);
      else if (data.error) end(Error(data.error));
      else end(null, data.result);
    };
    worker.onerror = event => end(Error(event.message || 'The engine worker failed to load.'));
    worker.onmessageerror = () => end(Error('The engine result could not be read.'));
    worker.postMessage({kind, input});
  });
}

export function cancelEngines() {
  for (const end of active) end(new DOMException('Project changed.', 'AbortError'));
}

window.addEventListener('pagehide', cancelEngines);
