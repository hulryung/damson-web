#!/bin/bash
# Run from damson-web on a Metal-capable Mac with an adjacent Damson checkout.
set -eu
: "${SHOTS:?Set SHOTS to an absolute output directory}"
mkdir -p "$SHOTS"
cd "${DAMSON_SOURCE:-../damson}"
testfile=Tests/DamsonTerminalTests/RetroSpotExportTests.swift
test ! -e "$testfile" || exit 1
trap 'rm -f "$testfile"' EXIT
sed -n '1,3p' Tests/DamsonTerminalTests/ScreenEffectPreviewTests.swift > "$testfile"
cat >> "$testfile" <<'SWIFT'
final class RetroSpotExportTests: XCTestCase {
    func testRender() throws {
        let folder = ProcessInfo.processInfo.environment["SHOTS"]!
        let glyphs = [
            ["11110","10001","10001","10001","11110"],
            ["01110","10001","11111","10001","10001"],
            ["10001","11011","10101","10001","10001"],
            ["01111","10000","01110","00001","11110"],
            ["01110","10001","10001","10001","01110"],
            ["10001","11001","10101","10011","10001"]
        ]
        let command = "claude --version"
        let cols = 64, rows = 15
        let grid = Grid(cols: cols, rows: rows, pen: CellAttrs(fg: .default))
        grid.setCursorVisible(false)
        func line(_ row: Int, _ col: Int, _ text: String, _ color: Int) {
            grid.setCursor(row: row, col: col)
            grid.applySGR([0, 1, 38, 5, color])
            for ch in text { grid.putChar(ch) }
        }
        for r in 0..<5 {
            let text = glyphs.map { $0[r].replacingOccurrences(of: "1", with: "█").replacingOccurrences(of: "0", with: " ") }.joined(separator: "  ")
            line(r+2, 11, text, [159,117,111,141,177][r])
        }
        line(9, 6, "❯", 121)
        for fx: ScreenEffect in [.none, .crt, .greenPhosphor, .vhs, .rainGlass, .underwater] {
            let config = DamsonConfig(fontFamily: "Menlo", fontSize: 14, screenEffect: fx, screenEffectIntensity: 1)
            let backend = try XCTUnwrap(MetalTerminalBackend(config: config))
            let font = fontWithNerdFallback(family: config.fontFamily, size: config.fontSize)
            let metrics = CellMetrics(width: ("M" as NSString).size(withAttributes: [.font:font]).width, height: 17)
            let count = fx == .none ? command.count+2 : fx.isAnimated ? 45 : 1
            for i in 0..<count {
                if fx == .none {
                    line(9, 8, String(command.prefix(i)) + "█", 231)
                    if i > command.count {
                        line(9, 8 + command.count, " ", 231)
                        line(10, 8, "2.1.358 (Claude Code)", 223)
                        line(12, 6, "❯", 121)
                        line(12, 8, "█", 231)
                    }
                }
                backend.effectTimeOverride = 17 + Float(i) / 30
                let cg = try XCTUnwrap(backend.renderToCGImage(grid: grid, config: config, state: RenderState(), metrics: metrics, cols: cols, rows: rows, scale: 2))
                let data = try XCTUnwrap(NSBitmapImageRep(cgImage: cg).representation(using: .png, properties: [:]))
                try data.write(to: URL(fileURLWithPath: folder + "/" + fx.rawValue + "-\(i).png"))
            }
        }
    }
}
SWIFT
swift test --filter RetroSpotExportTests/testRender
