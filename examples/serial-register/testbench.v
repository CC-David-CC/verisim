`timescale 1ns/1ns
module tb;
    reg clk = 0, reset = 1, serial_in = 0;
    wire [7:0] q;
    serial_register dut(clk, reset, serial_in, q);

    task tick;
        input rst, bit_in;
        input [7:0] expected;
        begin
            reset = rst;
            serial_in = bit_in;
            #5 clk = 1;
            #1;
            if (q !== expected) begin
                $display("FAIL t=%0t expected=%h got=%h", $time, expected, q);
                $finish;
            end
            $display("EDGE reset=%b in=%b q=%02h", reset, serial_in, q);
            #4 clk = 0;
        end
    endtask

    initial begin
        $dumpfile("dump.vcd");
        $dumpvars(1, tb);
        tick(1, 0, 8'h00);
        tick(0, 1, 8'h01);
        tick(1, 1, 8'h00); // clear a known nonzero value, even with input high
        tick(0, 1, 8'h01);
        tick(0, 0, 8'h02);
        tick(0, 1, 8'h05);
        tick(0, 0, 8'h0a);
        tick(0, 0, 8'h14);
        tick(0, 1, 8'h29);
        tick(0, 0, 8'h52);
        tick(0, 1, 8'ha5);
        $display("PASS serial_register A5");
        $finish;
    end
endmodule
