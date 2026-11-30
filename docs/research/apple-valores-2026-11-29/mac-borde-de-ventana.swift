import AppKit
import ObjectiveC
setvbuf(stdout, nil, _IONBF, 0)
let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
final class W: NSWindow { var activa = true; override func constrainFrameRect(_ f: NSRect, to s: NSScreen?) -> NSRect { f }; override var isKeyWindow: Bool { activa }; override var isMainWindow: Bool { activa } }
typealias F = @convention(c) (AnyObject, Selector) -> CGFloat
func num(_ o: NSObject, _ s: String) -> CGFloat { let sel = NSSelectorFromString(s); guard o.responds(to: sel) else { return -1 }; return unsafeBitCast(o.method(for: sel), to: F.self)(o, sel) }
func sombra(_ w: NSWindow) -> String {
  let sel = NSSelectorFromString("shadowParameters"); guard w.responds(to: sel), let d = w.perform(sel)?.takeUnretainedValue() as? NSDictionary else { return "—" }
  return d.allKeys.map { "\($0)".replacingOccurrences(of: "com.apple.WindowShadow", with: "") + "=" + "\(d[$0]!)" }.sorted().joined(separator: "  ")
}
let r = NSRect(x: -30000, y: -30000, width: 700, height: 460)
func probar(_ n: String, _ estilo: NSWindow.StyleMask, _ ap: NSAppearance.Name, _ activa: Bool, barra: Bool = false, lateral: Bool = false, hoja: Bool = false) {
  let w = W(contentRect: r, styleMask: estilo, backing: .buffered, defer: false); w.activa = activa
  w.appearance = NSAppearance(named: ap); w.isReleasedWhenClosed = false; w.hasShadow = true
  if lateral {
    let s = NSSplitViewController(); let a = NSViewController(); a.view = NSView(frame: NSRect(x: 0, y: 0, width: 220, height: 400)); let b = NSViewController(); b.view = NSView(frame: NSRect(x: 0, y: 0, width: 400, height: 400))
    s.addSplitViewItem(NSSplitViewItem(sidebarWithViewController: a)); s.addSplitViewItem(NSSplitViewItem(viewController: b)); w.contentViewController = s
  }
  if barra { w.toolbar = NSToolbar(identifier: "x"); w.toolbarStyle = .unified }
  w.setFrame(r, display: true); w.layoutIfNeeded()
  RunLoop.current.run(until: Date().addingTimeInterval(0.2))
  print(n, ap == .aqua ? "claro " : "oscuro", activa ? "activa" : "atrás ", "| esquina", num(w, "_cornerRadius"), "efectiva", num(w, "_effectiveCornerRadius"), "arriba", num(w, "_topCornerRadius"), "abajo", num(w, "_bottomCornerRadius"), "|", sombra(w))
  if lateral, ap == .darkAqua, activa { func a(_ v: NSView, _ n: Int) { if n > 6 { return }; let c = "\(type(of: v))"; if c.contains("Glass") || c.contains("Sidebar") || c.contains("Split") || (v.layer?.cornerRadius ?? 0) > 0 { print(String(repeating: " ", count: n), c, v.frame, "r", v.layer?.cornerRadius ?? 0, "borde", v.layer?.borderWidth ?? 0) }; for s in v.subviews { a(s, n + 1) } }; a(w.contentView!.superview!, 0) }
}
for ap in [NSAppearance.Name.aqua, .darkAqua] {
  for act in [true, false] {
    probar("ventana simple", [.titled, .closable, .resizable], ap, act)
    probar("con barra arriba", [.titled, .closable, .resizable, .fullSizeContentView], ap, act, barra: true)
    probar("con barra lateral", [.titled, .closable, .resizable, .fullSizeContentView], ap, act, barra: true, lateral: true)
    probar("panel utilitario", [.titled, .closable, .utilityWindow], ap, act)
  }
  let m = NSMenu(); m.addItem(withTitle: "Uno", action: nil, keyEquivalent: "")
  let pop = NSPopover(); pop.appearance = NSAppearance(named: ap)
}
