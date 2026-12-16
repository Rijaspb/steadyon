Pod::Spec.new do |s|
  s.name           = 'ScreenshotText'
  s.version        = '1.0.0'
  s.summary        = 'Reads the text of a screenshot on the phone'
  s.description    = 'Reads the text of a screenshot on the phone with Apple Vision.'
  s.license        = 'UNLICENSED'
  s.author         = 'Steady On'
  s.homepage       = 'https://getsteadyon.com'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.source_files = "**/*.swift"
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end
