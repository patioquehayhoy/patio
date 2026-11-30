import AppKit
import SwiftUI
setvbuf(stdout, nil, _IONBF, 0)
let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
final class W: NSWindow { override func constrainFrameRect(_ f: NSRect, to s: NSScreen?) -> NSRect { f }; override var isKeyWindow: Bool { true }; override var isMainWindow: Bool { true }; override var canBecomeKey: Bool { true } }
func todas<T: NSView>(_ v: NSView, _ t: T.Type) -> [T] { (v as? T).map { [$0] } ?? [] + v.subviews.flatMap { todas($0, t) } }
func recorre(_ v: NSView, _ f: (NSView) -> Void) { f(v); for s in v.subviews { recorre(s, f) } }
func shoot(_ view: NSView, _ size: NSSize, _ name: NSAppearance.Name, _ file: String) {
  let w = W(contentRect: NSRect(origin: NSPoint(x: -30000, y: -30000), size: size), styleMask: [.titled, .closable], backing: .buffered, defer: false)
  w.appearance = NSAppearance(named: name); w.isReleasedWhenClosed = false; w.alphaValue = 0; w.ignoresMouseEvents = true
  view.frame = NSRect(origin: .zero, size: size); view.autoresizingMask = [.width, .height]; w.contentView = view
  w.orderBack(nil)
  NotificationCenter.default.post(name: NSWindow.didBecomeKeyNotification, object: w); NotificationCenter.default.post(name: NSWindow.didBecomeMainNotification, object: w)
  RunLoop.current.run(until: Date().addingTimeInterval(0.8))
  recorre(view) { v in if let t = v as? NSTableView { w.makeFirstResponder(t) }; if let r = v as? NSTableRowView { r.isEmphasized = true; r.needsDisplay = true } }
  RunLoop.current.run(until: Date().addingTimeInterval(0.4))
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(size.width*4), pixelsHigh: Int(size.height*4), bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  rep.size = size
  view.cacheDisplay(in: view.bounds, to: rep)
  try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: file)); w.orderOut(nil)
}
struct Botones: View {
  var body: some View {
    VStack(alignment: .leading, spacing: 14) {
      ForEach([ControlSize.small, .regular, .large, .extraLarge], id: \.self) { s in
        HStack(spacing: 14) {
          Button("Publicar") {}.buttonStyle(.borderedProminent).buttonBorderShape(.roundedRectangle).controlSize(s)
          Button("Después") {}.buttonStyle(.bordered).buttonBorderShape(.roundedRectangle).controlSize(s)
          Button("Vidrio") {}.buttonStyle(.glass).buttonBorderShape(.roundedRectangle).controlSize(s)
        }
      }
      Picker("", selection: .constant(0)) { Text("Fotos").tag(0); Text("Listas").tag(1) }.pickerStyle(.segmented).frame(width: 200)
      TextField("", text: .constant("nombre@correo.com")).textFieldStyle(.roundedBorder).frame(width: 200)
      TextField("", text: .constant("nombre@correo.com")).textFieldStyle(.plain).frame(width: 200)
      Toggle("Casilla", isOn: .constant(true)); Toggle("Interruptor", isOn: .constant(true)).toggleStyle(.switch)
    }.padding(20).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading).environment(\.controlActiveState, .key)
  }
}
struct Barra: View {
  @State var sel: String? = "Documentos"
  var body: some View {
    List(selection: $sel) {
      Section("Favoritos") { ForEach(["Patio", "Documentos", "Descargas"], id: \.self) { Label($0, systemImage: "folder") } }
    }.listStyle(.sidebar).environment(\.controlActiveState, .key)
  }
}
struct Inset: View {
  @State var sel: String? = "Documentos"
  var body: some View { List(selection: $sel) { ForEach(["Patio", "Documentos", "Descargas", "Red"], id: \.self) { Text($0) } }.listStyle(.inset).environment(\.controlActiveState, .key) }
}
for (n, ap) in [("claro", NSAppearance.Name.aqua), ("oscuro", .darkAqua)] {
  shoot(NSHostingView(rootView: Botones()), NSSize(width: 520, height: 420), ap, "act-botones-\(n).png")
  shoot(NSHostingView(rootView: Barra()), NSSize(width: 260, height: 200), ap, "act-barra-\(n).png")
  shoot(NSHostingView(rootView: Inset()), NSSize(width: 300, height: 160), ap, "act-inset-\(n).png")
}
