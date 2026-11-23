import {yosys2digitaljs} from 'yosys2digitaljs/core';

const gates = new Set(['And','Or','Xor','Nand','Nor','Xnor','Not','Repeater']);

export function digitalLogicCircuit(netlist) {
  const circuit = yosys2digitaljs(netlist);
  if (!circuit.devices || Object.keys(circuit.subcircuits ?? {}).length ||
      Object.keys(circuit.devices).length > 128 || circuit.connectors.length > 512) {
    throw Error('Digital Logic supports small, flattened combinational netlists.');
  }
  for (const device of Object.values(circuit.devices)) {
    if ((device.bits ?? 1) !== 1) throw Error('Digital Logic export supports single-bit signals.');
    if (device.type === 'Input' || device.type === 'Output') {
      device.label = device.net;
      device.type = device.type === 'Input' ? 'Button' : 'Lamp';
    } else if (!gates.has(device.type)) {
      throw Error('Digital Logic export does not support ' + device.type + '.');
    }
  }
  return circuit;
}
