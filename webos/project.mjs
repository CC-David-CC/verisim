const format = 'webos-hdl-workbench/1';
const maxBytes = 1024 * 1024;
const nameFormat = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,79}$/;
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', {fatal:true});

export function validSourceName(name) {
  return typeof name === 'string' && nameFormat.test(name);
}

export function validateProject(data) {
  if (data?.format !== format || !['2005', '2009', '2012'].includes(data.generation) ||
      !Array.isArray(data.files) || data.files.length < 2 || data.files.length > 24) {
    throw Error('Select a supported HDL Workbench project.');
  }
  const names = new Set();
  const files = data.files.map(file => {
    if (!validSourceName(file?.name) || names.has(file.name) || typeof file.src !== 'string') {
      throw Error('Project files must have unique names and text contents.');
    }
    names.add(file.name);
    return {name:file.name, src:file.src};
  });
  return {format, generation:data.generation, files};
}

export function sourceRevision(generation, files) {
  return JSON.stringify({format, generation, files});
}

export function encodeProject(revision) {
  const bytes = encoder.encode(revision);
  if (bytes.length > maxBytes) throw Error('An HDL project must be 1 MiB or smaller.');
  validateProject(JSON.parse(revision));
  return bytes;
}

export function decodeProject(bytes) {
  if (bytes.length > maxBytes) throw Error('An HDL project must be 1 MiB or smaller.');
  return validateProject(JSON.parse(decoder.decode(bytes)));
}
