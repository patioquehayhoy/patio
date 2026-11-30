import UIKit
setvbuf(stdout, nil, _IONBF, 0)
func px(_ c: UIColor?, _ dark: Bool) -> String {
  guard let c else { return "—" }
  let t = UITraitCollection(traitsFrom: [UITraitCollection(userInterfaceStyle: dark ? .dark : .light), UITraitCollection(userInterfaceIdiom: .phone)])
  var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
  c.resolvedColor(with: t).getRed(&r, green: &g, blue: &b, alpha: &a)
  return String(format: "%3.0f %3.0f %3.0f a%.3f", r*255, g*255, b*255, a)
}
func par(_ n: String, _ c: UIColor?) { print(n.padding(toLength: 38, withPad: " ", startingAt: 0), px(c, false), "|", px(c, true)) }
print("== COLORES iOS (claro | oscuro)")
par("separator", .separator); par("opaqueSeparator", .opaqueSeparator)
par("label", .label); par("secondaryLabel", .secondaryLabel); par("tertiaryLabel", .tertiaryLabel); par("quaternaryLabel", .quaternaryLabel)
par("systemFill", .systemFill); par("secondarySystemFill", .secondarySystemFill); par("tertiarySystemFill", .tertiarySystemFill); par("quaternarySystemFill", .quaternarySystemFill)
par("systemBackground", .systemBackground); par("secondarySystemBackground", .secondarySystemBackground)
par("systemGroupedBackground", .systemGroupedBackground); par("secondarySystemGroupedBackground", .secondarySystemGroupedBackground)
par("systemGray", .systemGray); par("systemGray2", .systemGray2); par("systemGray3", .systemGray3); par("systemGray4", .systemGray4); par("systemGray5", .systemGray5); par("systemGray6", .systemGray6)
par("systemRed", .systemRed)
func estado(_ n: String, _ base: UIBackgroundConfiguration) {
  for (e, f) in [("normal", { (s: inout UICellConfigurationState) in }), ("tocada", { $0.isHighlighted = true }), ("elegida", { $0.isSelected = true })] as [(String, (inout UICellConfigurationState) -> Void)] {
    for dark in [false, true] {
      let t = UITraitCollection(traitsFrom: [UITraitCollection(userInterfaceStyle: dark ? .dark : .light), UITraitCollection(userInterfaceIdiom: .phone)])
      var s = UICellConfigurationState(traitCollection: t); f(&s)
      let b = base.updated(for: s)
      let c = b.resolvedBackgroundColor(for: .systemBlue)
      print("  \(n) \(e) \(dark ? "oscuro" : "claro ")  fondo \(px(c, dark))  radio \(b.cornerRadius)  línea \(px(b.strokeColor, dark)) \(b.strokeWidth)  margen \(b.backgroundInsets)")
    }
  }
}
print("== FILAS DE LISTA iOS")
if #available(macCatalyst 18.0, *) { estado("listCell", .listCell()) }
estado("listGroupedCell", .listGroupedCell())
estado("listSidebarCell", .listSidebarCell())
if #available(macCatalyst 18.0, *) { print("encabezado listHeader", UIBackgroundConfiguration.listHeader().cornerRadius) }
print("== TEXTO DE ENCABEZADOS Y FILAS")
func cont(_ n: String, _ c: UIListContentConfiguration) {
  print("  \(n): \(c.textProperties.font.fontName) \(c.textProperties.font.pointSize) color \(px(c.textProperties.color, false)) | \(px(c.textProperties.color, true)) mayus \(String(describing: c.textProperties.transform)) márgenes \(c.directionalLayoutMargins)")
}
cont("groupedHeader", .groupedHeader()); cont("plainHeader", .plainHeader()); cont("sidebarHeader", .sidebarHeader())
if #available(macCatalyst 18.0, *) { cont("header", .header()); cont("prominentInsetGroupedHeader", .prominentInsetGroupedHeader()); cont("extraProminentInsetGroupedHeader", .extraProminentInsetGroupedHeader()); cont("footer", .footer()) }
cont("cell", .cell()); cont("subtitleCell", .subtitleCell()); cont("sidebarCell", .sidebarCell())
print("== BOTONES iOS")
let estilos: [(String, UIButton.Configuration)] = [("filled", .filled()), ("gray", .gray()), ("tinted", .tinted()), ("bordered", .bordered()), ("borderedProminent", .borderedProminent())]
for (n, base) in estilos {
  for (tn, t) in [("mini", UIButton.Configuration.Size.mini), ("small", .small), ("medium", .medium), ("large", .large)] {
    for (cn, cs) in [("dynamic", UIButton.Configuration.CornerStyle.dynamic), ("fixed", .fixed), ("small", .small), ("medium", .medium), ("large", .large), ("capsule", .capsule)] {
      if n != "filled" && cn != "dynamic" { continue }
      var c = base; c.title = "Publicar"; c.buttonSize = t; c.cornerStyle = cs
      let b = UIButton(configuration: c); b.traitOverrides.userInterfaceIdiom = .phone; b.updateConfiguration(); b.sizeToFit(); b.layoutIfNeeded()
      print("  \(n) \(tn) \(cn): \(b.intrinsicContentSize) radio \(b.configuration?.background.cornerRadius ?? -1) línea \(b.configuration?.background.strokeWidth ?? -1)")
    }
  }
}
for (tn, c) in [("gray", UIButton.Configuration.gray()), ("bordered", .bordered()), ("tinted", .tinted())] {
  let b = UIButton(configuration: c); b.updateConfiguration(); par("fondo \(tn)", b.configuration?.background.backgroundColor)
}
let seg = UISegmentedControl(items: ["Fotos", "Listas"]); print("segmentado", seg.intrinsicContentSize)
let sw = UISwitch(); print("switch", sw.intrinsicContentSize)
let tf = UITextField(); tf.borderStyle = .roundedRect; tf.text = "a"; print("campo", tf.intrinsicContentSize)
print("idioma", UITraitCollection.current.userInterfaceIdiom.rawValue, UIDevice.current.systemName, UIDevice.current.systemVersion)
