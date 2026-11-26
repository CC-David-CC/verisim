# HDL Workbench on the Galaxy S10+

Open **Electronics → HDL Workbench**. In **Examples**, choose
**Gate-Level — Half Adder** and tap **Run**. The packaged Icarus worker
runs all four input combinations. The console should show sum and carry
as `0,0` for 00, `1,0` for 01 and 10, and `0,1` for 11.

Choose **Waveform**, select **sum** and **carry**, and tap **Fit**.
The timing plot fits in the narrow phone view, and adjacent time labels have space between them. The editor, console and
waveform follow the WebOS color scheme.

![The real half-adder sum and carry waveforms on a Galaxy S10+](phone-waveform.png)

## Save and reopen the source project

1. Open the **testbench.v** tab and add a Verilog comment. Tap **Run**
   to verify the testbench still produces the same four rows.
2. Use the WebOS **Save** control above the editor. Choose a folder in
   **My files** and enter a bare filename. The app adds `.hdl.json`.
3. **Save as** suggests the current project name with the compound suffix
   once. Enter another name to save a copy.
4. Close the window, open the project from **My files**, and run again.
   Changes saved in this window update the original project path.

![An HDL project saved with its complete filename](phone-save.png)

A project contains the design, testbench, any additional source files
and the language mode. Run regenerates the results from those sources.
The signed-in desktop and phone checks opened the file in a fresh session.
The guest replay used temporary My files within one session.

## Verification and build

The physical Galaxy S10+ ran Chrome 158.0.8127.92 at 411 CSS pixels wide.
Run is 44 CSS pixels high and fits next to both header selectors. With
the Android keyboard open, the editor area increased from 63 to 114
CSS pixels. Desktop Chromium 158.0.8127.36 passed the file cycle at 820
and 1300 CSS pixels. The desktop also downloaded the VCD with the sum
signal and 30 ns sample, synthesized the circuit in Gates mode and saved
the Digital Logic circuit with lamps and connectors.

The phone verified four of ten workflow groups: an example simulation,
signal selection and Fit, editing and rerunning Verilog, and the editable Files cycle.
Desktop verified seven of ten, including the VCD, gate schematic and
Digital Logic file export. Local source import and zip, the other
language modes, and RTL synthesis still need separate checks.

The app is built with `webos/build-webos.mjs` and the pinned Icarus,
Yosys, renderer, and CodeMirror inputs in the
[WebOS build guide](../../webos/README.md). The current bundle reuses
the verified engine worker and browser binaries. Twelve Files
association checks passed.

Runtime revision `919db9a45464d8029764c9560cec56aac54f85cc` is live in
viewer `a898c954da9c31a40fe1c2f0936918bbe7cdbecf2d8a6821dd00515652cc3608`.
All 40 changed paths matched over HTTPS. The hosted S10+ guest replay
verified the truth table, waveform tap sequence and label spacing,
and reopened, changed and reran the editable project. Both screenshots
are from that replay.

[WebOS release and rollback](https://github.com/CC-David-CC/WebOS/blob/webos/hdl-phone-projects/deploy/ACTIVE-RELEASE.md#hdl-workbench-phone-waveforms-and-files)
