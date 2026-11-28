# Serial register reference

Use Verilog-2005. Load testbench.v and design.v into their corresponding HDL Workbench tabs. Run checks all eleven rising edges and prints PASS only after the last comparison. In Waveform select clk, reset, serial_in and q, then Fit. Download dump.vcd to inspect the recorded values.

Reset is synchronous, active high and takes priority over serial_in. After reset, clock the bits 1 0 1 0 0 1 0 1, most significant first. After each rising edge expect 01, 02, 05, 0A, 14, 29, 52, A5 in hex. The setup clocks a one and then clears it with reset to prove reset from a nonzero state. Synthesize design.v in Gates mode. Save the two-source project from the WebOS toolbar, close the window, open the .hdl.json from My files and run again.
