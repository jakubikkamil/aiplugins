import { expect, it } from "vitest";

import { toCsv } from "@/lib/csv";

it("quotes cells and neutralises spreadsheet formulas", () => {
  const csv = toCsv([{ name: '=HYPERLINK("x")', hours: 7.5 }], ["name", "hours"]);
  expect(csv).toBe('"name","hours"\r\n"\'=HYPERLINK(""x"")","7.5"\r\n');
});
