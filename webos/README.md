# HDL Workbench in WebOS

This component adapts the pinned VeriSim page to the WebOS Files bridge. The
editable project carries the testbench and design, their language mode, and
additional files. The waveform and synthesis run in browser workers and are
generated again from the saved sources when the project is reopened.

Build Icarus with build/build.sh and Emscripten 6.0.0. Use the identified Icarus
source c7530dbcc186de2f21eacde14fd28061b885924c, its checked-in patch, and
an archive of its original source tree. From webos, run npm ci --ignore-scripts
and then:

    node build-webos.mjs OUTPUT IVC_BUILD_OUT IVC_SOURCE_ARCHIVE

This generates the page, locally bundled editor, ahead-of-time validated
schematic renderer, application worker modules and the source notices. Package
it with the WebOS binary studio packager. The testbench and synthesis outputs
support the modes documented by VeriSim and Icarus.

Choose Gates mode and Save for Digital Logic to create a .logic.json circuit in
WebOS Files from a supported synthesized combinational design.
