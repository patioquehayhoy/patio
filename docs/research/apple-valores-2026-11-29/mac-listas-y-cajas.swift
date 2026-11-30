import AppKit
import SwiftUI
setvbuf(stdout, nil, _IONBF, 0)
let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
final class W: NSWindow { override func constrainFrameRect(_ f: NSRect, to s: NSScreen?) -> NSRect { f }; override var canBecomeKey: Bool { true } }
func shoot(_ view: NSView, _ size: NSSize, _ name: NSAppearance.Name, _ file: String, _ after: ((NSView) -> Void)? = nil) {
  let w = W(contentRect: NSRect(origin: NSPoint(x: -30000, y: -30000), size: size), styleMask: [.titled, .closable], backing: .buffered, defer: false)
  w.appearance = NSAppearance(named: name); w.isReleasedWhenClosed = false; w.alphaValue = 0; w.ignoresMouseEvents = true
  view.frame = NSRect(origin: .zero, size: size); view.autoresizingMask = [.width, .height]
  w.contentView = view
  w.orderBack(nil)
  RunLoop.current.run(until: Date().addingTimeInterval(0.8))
  view.layoutSubtreeIfNeeded()
  after?(view)
  RunLoop.current.run(until: Date().addingTimeInterval(0.4))
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(size.width*4), pixelsHigh: Int(size.height*4), bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  rep.size = size
  view.cacheDisplay(in: view.bounds, to: rep)
  try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: file))
  w.orderOut(nil)
}
struct Demo: View {
  var body: some View {
    Form {
      Section("Favoritos") { Text("Patio"); Text("Documentos"); Text("Descargas") }
      Section("Ubicaciones") { Text("Google Drive"); Toggle("Aviso", isOn: .constant(true)) }
    }.formStyle(.grouped)
  }
}
struct Barra: View {
  @State var sel: String? = "Documentos"
  var body: some View {
    List(selection: $sel) {
      Section("Favoritos") { ForEach(["Patio", "Documentos", "Descargas"], id: \.self) { Label($0, systemImage: "folder") } }
      Section("Ubicaciones") { ForEach(["Drive", "Red"], id: \.self) { Label($0, systemImage: "cloud") } }
    }.listStyle(.sidebar)
  }
}
struct Inset: View {
  @State var sel: String? = "Documentos"
  var body: some View { List(selection: $sel) { ForEach(["Patio", "Documentos", "Descargas", "Red"], id: \.self) { Text($0) } }.listStyle(.inset) }
}
func capas(_ v: NSView, _ n: Int) {
  if n > 12 { return }
  let l = v.layer
  let cls = "\(type(of: v))"
  if let l, l.cornerRadius > 0 || l.borderWidth > 0 { print(String(repeating: " ", count: n), cls, v.frame, "radio", l.cornerRadius, l.cornerCurve.rawValue, "borde", l.borderWidth, "fondo", l.backgroundColor.map { String(describing: $0.components) } ?? "-") }
  else if cls.contains("Row") || cls.contains("Selection") || cls.contains("Box") || cls.contains("Background") { print(String(repeating: " ", count: n), cls, v.frame) }
  for s in v.subviews { capas(s, n + 1) }
}
for (n, ap) in [("claro", NSAppearance.Name.aqua), ("oscuro", .darkAqua)] {
  print("=====", n)
  shoot(NSHostingView(rootView: Demo()), NSSize(width: 420, height: 400), ap, "form-\(n).png") { v in print("form"); capas(v, 0) }
  shoot(NSHostingView(rootView: Barra()), NSSize(width: 260, height: 300), ap, "barra-\(n).png") { v in print("barra"); capas(v, 0) }
  shoot(NSHostingView(rootView: Inset()), NSSize(width: 300, height: 200), ap, "inset-\(n).png") { v in print("inset"); capas(v, 0) }
}
