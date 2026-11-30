import AppKit
import SwiftUI

let app = NSApplication.shared
app.setActivationPolicy(.prohibited)

// ── 1. Colores oficiales, resueltos
func rgba(_ c: NSColor, _ n: NSAppearance.Name) -> String {
  var out = "?"
  NSAppearance(named: n)!.performAsCurrentDrawingAppearance {
    if let d = c.usingColorSpace(.sRGB) { out = String(format: "%3.0f %3.0f %3.0f a%.3f", d.redComponent*255, d.greenComponent*255, d.blueComponent*255, d.alphaComponent) }
  }
  return out
}
let colores: [(String, NSColor)] = [
  ("separatorColor", .separatorColor), ("gridColor", .gridColor),
  ("selectedContentBackground", .selectedContentBackgroundColor), ("unemphasizedSelectedContentBackground", .unemphasizedSelectedContentBackgroundColor),
  ("labelColor", .labelColor), ("secondaryLabel", .secondaryLabelColor), ("tertiaryLabel", .tertiaryLabelColor), ("quaternaryLabel", .quaternaryLabelColor),
  ("systemFill", .systemFill), ("secondarySystemFill", .secondarySystemFill), ("tertiarySystemFill", .tertiarySystemFill), ("quaternarySystemFill", .quaternarySystemFill), ("quinarySystemFill", .quinarySystemFill),
  ("windowBackground", .windowBackgroundColor), ("controlBackground", .controlBackgroundColor), ("underPage", .underPageBackgroundColor), ("controlColor", .controlColor), ("highlight", .highlightColor), ("shadow", .shadowColor)]
print("== COLORES (claro | oscuro)")
for (n, c) in colores { print(n.padding(toLength: 40, withPad: " ", startingAt: 0), rgba(c, .aqua), "|", rgba(c, .darkAqua)) }

// ── 2. Medidas propias de los controles
print("== CONTROLES (ancho x alto por tamaño)")
let tamanos: [(String, NSControl.ControlSize)] = [("mini", .mini), ("small", .small), ("regular", .regular), ("large", .large), ("extraLarge", .extraLarge)]
for (n, t) in tamanos {
  let b = NSButton(title: "Publicar", target: nil, action: nil); b.bezelStyle = .push; b.controlSize = t
  let seg = NSSegmentedControl(labels: ["Fotos", "Listas"], trackingMode: .selectOne, target: nil, action: nil); seg.controlSize = t
  let tf = NSTextField(string: "Hola"); tf.controlSize = t
  let pop = NSPopUpButton(); pop.addItem(withTitle: "Uno"); pop.controlSize = t
  let sw = NSSwitch(); sw.controlSize = t
  print(n, "push", b.fittingSize.height, "seg", seg.fittingSize.height, "campo", tf.fittingSize.height, "popup", pop.fittingSize.height, "switch", sw.fittingSize)
}

// ── 3. Dibujos fuera de pantalla
func shoot(_ view: NSView, _ size: NSSize, _ name: NSAppearance.Name, _ file: String) {
  let w = NSWindow(contentRect: NSRect(origin: .zero, size: size), styleMask: [.titled, .fullSizeContentView], backing: .buffered, defer: false)
  w.appearance = NSAppearance(named: name)
  w.isReleasedWhenClosed = false
  let c = NSView(frame: NSRect(origin: .zero, size: size)); c.wantsLayer = true
  view.frame = c.bounds; view.autoresizingMask = [.width, .height]
  c.addSubview(view); w.contentView = c
  w.layoutIfNeeded(); c.layoutSubtreeIfNeeded()
  RunLoop.current.run(until: Date().addingTimeInterval(0.6))
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(size.width*4), pixelsHigh: Int(size.height*4), bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  rep.size = size
  c.cacheDisplay(in: c.bounds, to: rep)
  try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: file))
}
struct Demo: View {
  var body: some View {
    Form {
      Section("Favoritos") {
        Text("Patio"); Text("Documentos"); Text("Descargas")
      }
      Section("Ubicaciones") { Text("Google Drive"); Toggle("Aviso", isOn: .constant(true)) }
    }.formStyle(.grouped)
  }
}
struct Botones: View {
  var body: some View {
    VStack(alignment: .leading, spacing: 14) {
      ForEach([ControlSize.mini, .small, .regular, .large, .extraLarge], id: \.self) { s in
        HStack(spacing: 14) {
          Button("Publicar") {}.buttonStyle(.borderedProminent).controlSize(s)
          Button("Después") {}.buttonStyle(.bordered).controlSize(s)
          Button("Publicar") {}.buttonStyle(.borderedProminent).buttonBorderShape(.roundedRectangle).controlSize(s)
          Button("Después") {}.buttonStyle(.bordered).buttonBorderShape(.roundedRectangle).controlSize(s)
        }
      }
      Picker("", selection: .constant(0)) { Text("Fotos").tag(0); Text("Listas").tag(1) }.pickerStyle(.segmented).frame(width: 200)
      TextField("", text: .constant("nombre@correo.com")).textFieldStyle(.roundedBorder).frame(width: 200)
      GroupBox("Caja") { Text("Contenido").frame(width: 180, height: 40) }
    }.padding(20).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
  }
}
for (n, ap) in [("claro", NSAppearance.Name.aqua), ("oscuro", .darkAqua)] {
  shoot(NSHostingView(rootView: Demo()), NSSize(width: 420, height: 360), ap, "form-\(n).png")
  shoot(NSHostingView(rootView: Botones()), NSSize(width: 520, height: 420), ap, "botones-\(n).png")
}
print("dibujos listos")
