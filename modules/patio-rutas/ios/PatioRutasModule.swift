import ExpoModulesCore
import MapKit

/// La ruta de donde estás a un lugar, a pie o en auto (Parco, 13 dic 2026). La calcula Apple en
/// el propio teléfono con MKDirections: sin llave, sin costo y sin pasar por nuestro servidor.
/// La pide lib/route.ts y la dibuja el mapa de un lugar (app/mapa/[id].tsx).
public class PatioRutasModule: Module {
  public func definition() -> ModuleDefinition {
    Name("PatioRutas")

    // `from` y `to`: [latitud, longitud]. nil si no hay cómo llegar; si no hay red, falla y la
    // app se queda con sus minutos estimados.
    AsyncFunction("route") { (from: [Double], to: [Double], walking: Bool) async throws -> [String: Any]? in
      guard let start = Self.place(from), let end = Self.place(to) else {
        return nil
      }
      let request = MKDirections.Request()
      request.source = start
      request.destination = end
      request.transportType = walking ? .walking : .automobile

      do {
        guard let route = try await MKDirections(request: request).calculate().routes.first else {
          return nil
        }
        let line = route.polyline
        let points = UnsafeBufferPointer(start: line.points(), count: line.pointCount)
        return [
          "points": points.flatMap { [$0.coordinate.latitude, $0.coordinate.longitude] },
          "meters": route.distance,
          "seconds": route.expectedTravelTime
        ]
      } catch let error as MKError where error.code == .directionsNotFound {
        return nil
      }
    }
  }

  private static func place(_ point: [Double]) -> MKMapItem? {
    guard point.count == 2 else {
      return nil
    }
    let coordinate = CLLocationCoordinate2D(latitude: point[0], longitude: point[1])
    return CLLocationCoordinate2DIsValid(coordinate) ? MKMapItem(placemark: MKPlacemark(coordinate: coordinate)) : nil
  }
}
