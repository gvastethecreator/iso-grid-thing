import { describe, expect, it } from "vitest";
import { ensureSvgXmlns, wrapSvgXml } from "./svgExport";

describe("svgExport xml helpers", () => {
  it("adds the SVG xmlns when it is missing", () => {
    expect(ensureSvgXmlns('<svg width="10"></svg>')).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" width="10"></svg>',
    );
  });

  it("keeps an existing xmlns and wraps the XML declaration", () => {
    const source = '<svg xmlns="http://www.w3.org/2000/svg"></svg>';
    expect(ensureSvgXmlns(source)).toBe(source);
    expect(wrapSvgXml(source)).toBe(`<?xml version="1.0" standalone="no"?>\r\n${source}`);
  });
});
