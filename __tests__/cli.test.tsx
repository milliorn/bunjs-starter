import { afterEach, beforeEach, describe, it, expect, mock, spyOn } from "bun:test";
import { main } from "../src/cli.tsx";
import { captureOutput } from "./helpers/captureOutput.ts";

afterEach(() => {
  mock.restore();
});

describe("cli.tsx", () => {
  let exitSpy: ReturnType<typeof spyOn>;

  beforeEach(() => {
    exitSpy = spyOn(process, "exit").mockImplementation(
      (() => undefined) as never,
    );
  });

  it("prints a random number with no args", async () => {
    const output = await captureOutput(() => main([]));
    expect(output).toMatch(/Your random number is \d+/);
    expect(exitSpy).not.toHaveBeenCalled();
  });

  it("prints a random number in range", async () => {
    const output = await captureOutput(() => main(["5", "10"]));
    const match = output.match(/Your random number is (\d+)/);
    expect(match).not.toBeNull();
    const num = Number(match?.[1]);
    expect(num).toBeGreaterThanOrEqual(5);
    expect(num).toBeLessThanOrEqual(10);
    expect(exitSpy).not.toHaveBeenCalled();
  });

  it("shows help with --help", async () => {
    const output = await captureOutput(() => main(["--help"]));
    expect(output).toMatch(/Usage:/);
    expect(output).toMatch(/Arguments:/);
    expect(output).toMatch(/min\s+Minimum integer/);
    expect(output).toMatch(/max\s+Maximum integer/);
    expect(exitSpy).not.toHaveBeenCalled();
  });

  for (const args of [["foo", "--help"], ["1", "2", "3", "-h"]]) {
    it(`shows help instead of an error for ${JSON.stringify(args)}`, async () => {
      const output = await captureOutput(() => main(args));
      expect(output).toMatch(/Usage:/);
      expect(output).not.toMatch(/Error:/);
      expect(exitSpy).not.toHaveBeenCalled();
    });
  }

  it("shows error for invalid min", async () => {
    const output = await captureOutput(() => main(["foo", "10"]));
    expect(output).toMatch(/min must be an integer/);
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  it("shows error for invalid max", async () => {
    const output = await captureOutput(() => main(["5", "bar"]));
    expect(output).toMatch(/max must be an integer/);
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  it("rejects a decimal min", async () => {
    const output = await captureOutput(() => main(["1.5", "2"]));
    expect(output).toMatch(/min must be an integer/);
    expect(output).not.toMatch(/Your random number/);
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  it("rejects an Infinity max", async () => {
    const output = await captureOutput(() => main(["0", "Infinity"]));
    expect(output).toMatch(/max must be an integer/);
    expect(output).not.toMatch(/Your random number/);
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  it("rejects an empty min", async () => {
    const output = await captureOutput(() => main(["", "10"]));
    expect(output).toMatch(/min must be an integer/);
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  it("rejects an empty max", async () => {
    const output = await captureOutput(() => main(["5", ""]));
    expect(output).toMatch(/max must be an integer/);
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  for (const bad of ["0x10", "0b1", "1e2", " 5 ", "+5", "1.0"]) {
    it(`rejects ${JSON.stringify(bad)} as min`, async () => {
      const output = await captureOutput(() => main([bad, "200"]));
      expect(output).toMatch(/min must be an integer/);
      expect(output).not.toMatch(/Your random number/);
      expect(exitSpy).toHaveBeenCalledWith(1);
    });

    it(`rejects ${JSON.stringify(bad)} as max`, async () => {
      const output = await captureOutput(() => main(["0", bad]));
      expect(output).toMatch(/max must be an integer/);
      expect(output).not.toMatch(/Your random number/);
      expect(exitSpy).toHaveBeenCalledWith(1);
    });
  }

  it("accepts negative bounds", async () => {
    const output = await captureOutput(() => main(["-3", "-3"]));
    expect(output).toMatch(/Your random number is -3\b/);
    expect(exitSpy).not.toHaveBeenCalled();
  });

  it("says a too-large integer bound is out of range, not that it is not an integer", async () => {
    const output = await captureOutput(() => main(["0", "99999999999999999999"]));
    expect(output).toMatch(
      /max must be between -9007199254740991 and 9007199254740991/,
    );
    expect(output).not.toMatch(/must be an integer/);
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  it("says a too-small integer min is out of range", async () => {
    const output = await captureOutput(() => main(["-9007199254740992", "0"]));
    expect(output).toMatch(
      /min must be between -9007199254740991 and 9007199254740991/,
    );
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  it("explains the accepted format when rejecting +5", async () => {
    const output = await captureOutput(() => main(["+5", "10"]));
    expect(output).toMatch(
      /min must be an integer written as digits, with an optional leading minus/,
    );
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  it("rejects a third argument", async () => {
    const output = await captureOutput(() => main(["1", "2", "junk"]));
    expect(output).toMatch(/expected at most two arguments/);
    expect(output).not.toMatch(/Your random number/);
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  it("shows error if min > max", async () => {
    const output = await captureOutput(() => main(["10", "5"]));
    expect(output).toMatch(/min \(10\) cannot be greater than max \(5\)/);
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  it("names the default max when only a min above it is given", async () => {
    const output = await captureOutput(() => main(["150"]));
    expect(output).toMatch(/min \(150\) cannot be greater than max \(100\)/);
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  it("rejects a range too large to pick from exactly", async () => {
    const output = await captureOutput(() =>
      main(["-9007199254740991", "9007199254740991"]),
    );
    expect(output).toMatch(/range between min and max is too large/);
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  it("accepts a range of exactly 2^53 values and can reach max", async () => {
    spyOn(Math, "random").mockReturnValue(1 - 2 ** -53);
    const output = await captureOutput(() => main(["-1", "9007199254740990"]));
    expect(output).toMatch(/Your random number is 9007199254740990\b/);
    expect(exitSpy).not.toHaveBeenCalled();
  });

  it("rejects a range of 2^53 + 1 values", async () => {
    const output = await captureOutput(() => main(["-2", "9007199254740990"]));
    expect(output).toMatch(/range between min and max is too large/);
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  it("shows help with -h", async () => {
    const output = await captureOutput(() => main(["-h"]));
    expect(output).toMatch(/Usage:/);
    expect(output).toMatch(/Arguments:/);
    expect(exitSpy).not.toHaveBeenCalled();
  });

  it("uses the default max of 100 when only min is given", async () => {
    spyOn(Math, "random").mockReturnValue(0.9999999999);
    const output = await captureOutput(() => main(["5"]));
    expect(output).toMatch(/Your random number is 100\b/);
    expect(exitSpy).not.toHaveBeenCalled();
  });

  it("prints min when min equals max", async () => {
    const output = await captureOutput(() => main(["7", "7"]));
    expect(output).toMatch(/Your random number is 7\b/);
    expect(exitSpy).not.toHaveBeenCalled();
  });
});
