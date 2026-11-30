import UIKit
import ObjectiveC
setvbuf(stdout, nil, _IONBF, 0)
// crear NSApplication sin icono ni ventana
let nsapp = (NSClassFromString("NSApplication") as! NSObject.Type).perform(NSSelectorFromString("sharedApplication"))!.takeUnretainedValue() as! NSObject
_ = nsapp.perform(NSSelectorFromString("setActivationPolicy:"), with: 2 as NSNumber)
func arbol(_ v: UIView, _ n: Int) {
  let l = v.layer
  if n < 8 {
    print(String(repeating: "  ", count: n) + "\(type(of: v))", "x\(v.frame.minX) y\(v.frame.minY) \(v.frame.width)x\(v.frame.height)", l.cornerRadius > 0 ? "radio \(l.cornerRadius) \(l.cornerCurve.rawValue) esquinas \(l.maskedCorners.rawValue)" : "", l.borderWidth > 0 ? "BORDE \(l.borderWidth)" : "", v.backgroundColor.map { "fondo \($0)" } ?? "")
    for s in v.subviews { arbol(s, n + 1) }
  }
}
func class_copyIvarListNames(_ c: AnyClass) -> [String] { var n: UInt32 = 0; guard let l = class_copyIvarList(c, &n) else { return [] }; return (0..<Int(n)).compactMap { ivar_getName(l[$0]).map { String(cString: $0) } } }
final class DS: NSObject, UICollectionViewDataSource {
  let reg = UICollectionView.CellRegistration<UICollectionViewListCell, String> { c, i, t in
    var k = i.section == 1 ? UIListContentConfiguration.subtitleCell() : UIListContentConfiguration.cell(); k.text = t; if i.section == 1 { k.secondaryText = "segundo renglón" }; k.image = i.section == 1 ? UIImage(systemName: "fork.knife") : nil
    c.contentConfiguration = k; c.accessories = [.disclosureIndicator()] }
  let head = UICollectionView.SupplementaryRegistration<UICollectionViewListCell>(elementKind: UICollectionView.elementKindSectionHeader) { c, _, _ in var k = UIListContentConfiguration.header(); k.text = "Abiertos ahora"; c.contentConfiguration = k }
  func numberOfSections(in collectionView: UICollectionView) -> Int { 2 }
  func collectionView(_ c: UICollectionView, numberOfItemsInSection s: Int) -> Int { 3 }
  func collectionView(_ c: UICollectionView, cellForItemAt i: IndexPath) -> UICollectionViewCell { c.dequeueConfiguredReusableCell(using: reg, for: i, item: "Fila \(i.item)") }
  func collectionView(_ c: UICollectionView, viewForSupplementaryElementOfKind k: String, at i: IndexPath) -> UICollectionReusableView { c.dequeueConfiguredReusableSupplementary(using: head, for: i) }
}
for (nombre, ap) in [("insetGrouped", UICollectionLayoutListConfiguration.Appearance.insetGrouped), ("sidebar", .sidebar)] {
  var conf = UICollectionLayoutListConfiguration(appearance: ap); conf.headerMode = .supplementary
  let layout = UICollectionViewCompositionalLayout.list(using: conf)
  let cv = UICollectionView(frame: CGRect(x: 0, y: 0, width: 390, height: 800), collectionViewLayout: layout)
  let ds = DS(); cv.dataSource = ds
  cv.setNeedsLayout(); cv.layoutIfNeeded(); cv.layoutIfNeeded()
  print("=====", nombre, "celdas visibles", cv.visibleCells.count)
  for s in 0..<2 { for i in 0..<3 { if let a = layout.layoutAttributesForItem(at: IndexPath(item: i, section: s)) { print("sección \(s) fila \(i)", a.frame) } }
    if let h = layout.layoutAttributesForSupplementaryView(ofKind: UICollectionView.elementKindSectionHeader, at: IndexPath(item: 0, section: s)) { print("encabezado \(s)", h.frame) } }
  if let c = cv.cellForItem(at: IndexPath(item: 0, section: 0)) { c.isSelected = false; c.layoutIfNeeded(); arbol(c, 0) }
  if let c = cv.cellForItem(at: IndexPath(item: 2, section: 0)) { arbol(c, 0) }
  if let c = cv.cellForItem(at: IndexPath(item: 1, section: 1)) as? UICollectionViewListCell { c.isSelected = true; c.setNeedsUpdateConfiguration(); c.layoutIfNeeded(); print("-- elegida"); arbol(c, 0); print("separador desde", c.separatorLayoutGuide.layoutFrame) }
  if let c = cv.cellForItem(at: IndexPath(item: 0, section: 0)) as? UICollectionViewListCell {
    for v in [c as UIView] + c.subviews { if #available(macCatalyst 26.0, *) { print("  esquina efectiva", type(of: v), v.effectiveRadius(corner: .topLeft), v.effectiveRadius(corner: .bottomLeft), "curva", v.layer.cornerCurve.rawValue, "conf", v.cornerConfiguration) } }
    let m = class_copyIvarListNames(type(of: c.subviews[0]))
    print("  ivars fondo", m)
    if let at = layout.layoutAttributesForItem(at: IndexPath(item: 0, section: 0)) { print("  atributos", class_copyIvarListNames(type(of: at)), at.debugDescription) }
    print("  estado", c.configurationState)
  }
  if let h = cv.supplementaryView(forElementKind: UICollectionView.elementKindSectionHeader, at: IndexPath(item: 0, section: 0)) { print("-- encabezado"); arbol(h, 0) }
}
