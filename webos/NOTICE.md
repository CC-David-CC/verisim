# HDL Workbench browser components

The editor, Icarus workflow, waveform view and schematic panel come from
VeriSim by Senol Gulgonul and contributors, based on commit
ab0ff3862a8cf8c6535117a64d370c4bf263042f. See VeriSim-README.md and the GPL
license in this directory.

Icarus Verilog's corresponding source is at
https://github.com/steveicarus/iverilog/tree/c7530dbcc186de2f21eacde14fd28061b885924c .
The Icarus patch and build commands are included next to this notice. The
engine is built with Emscripten 6.0.0.

CodeMirror 5.65.16 comes from the locked npm dependency and uses the MIT
license. YoWASP packages Yosys 0.66.1164 under the ISC license. VeriSim's
bundled netlistsvg and Eclipse Layout Kernel render the schematic, with
upstream at https://github.com/nturley/netlistsvg and
https://github.com/kieler/elkjs respectively. The upstream notice identifies
the netlistsvg MIT and Eclipse Layout Kernel EPL-2.0 terms.
