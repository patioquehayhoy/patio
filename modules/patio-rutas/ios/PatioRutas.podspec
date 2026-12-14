Pod::Spec.new do |s|
  s.name           = 'PatioRutas'
  s.version        = '1.0.0'
  s.summary        = 'La ruta a un lugar, calculada por Apple en el teléfono'
  s.description    = 'MKDirections para el mapa de un lugar en Patio'
  s.author         = 'Patio'
  s.homepage       = 'https://docs.expo.dev/modules/overview/'
  s.platforms      = { :ios => '15.1' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
  s.source_files = '**/*.{h,m,mm,swift}'
end
