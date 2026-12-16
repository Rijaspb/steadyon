import ExpoModulesCore
import Vision

// Reads the text of a picture on the phone with Apple's Vision. The text is only handed back to the
// app: it is never printed, logged or written to a file, and nothing here uses the network.
public class ScreenshotTextModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ScreenshotText")

    // Reads one temporary copy made by the photo picker, then deletes it, also if reading fails.
    // The user's own photo is not touched.
    AsyncFunction("readLines") { (url: URL) -> [[String: Any]] in
      // Only ever read (and delete) files inside this app's own cache.
      guard isInCaches(url) else {
        throw NotAPickerCopyException()
      }
      defer { try? FileManager.default.removeItem(at: url) }

      let request = VNRecognizeTextRequest()
      request.recognitionLevel = .accurate
      request.recognitionLanguages = ["en-US"]
      // Off, so shop names and amounts are not "corrected" into other words.
      request.usesLanguageCorrection = false
      try VNImageRequestHandler(url: url, options: [:]).perform([request])

      // Vision measures from the bottom left, 0 to 1. The app wants it from the top left.
      return (request.results ?? []).compactMap { observation -> [String: Any]? in
        guard let text = observation.topCandidates(1).first?.string else {
          return nil
        }
        let box = observation.boundingBox
        return ["text": text, "x": box.minX, "y": 1 - box.maxY, "height": box.height]
      }
    }

    // Deletes any copies left behind (for example if the app was closed half way).
    // Returns how many there were.
    AsyncFunction("clearPickedImages") { () -> Int in
      // The folder expo-image-picker saves its copies in.
      let folder = cachesDirectory.appendingPathComponent("ImagePicker")
      let files = (try? FileManager.default.contentsOfDirectory(at: folder, includingPropertiesForKeys: nil)) ?? []
      for file in files {
        try? FileManager.default.removeItem(at: file)
      }
      return files.count
    }
  }
}

private var cachesDirectory: URL {
  FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
}

private func isInCaches(_ url: URL) -> Bool {
  let caches = cachesDirectory.resolvingSymlinksInPath().path + "/"
  return url.isFileURL && url.resolvingSymlinksInPath().path.hasPrefix(caches)
}

private final class NotAPickerCopyException: Exception {
  override var reason: String {
    "Only a picked picture can be read"
  }
}
