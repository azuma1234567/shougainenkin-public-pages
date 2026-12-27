// WebKit(iPhone の Safari と同じ中身)で、ページを順に開いて JavaScript の答えを返す小さな道具。scripts/verify-naibu.mjs が使う。
//   webkit <プロキシのポート> <cookie のしまい場所の UUID> '<手順の JSON>'
// 手順: ["open", 住所] / ["wait", 秒] / ["js", 式] / ["cookies"] / ["remove"](しまい場所ごと消す)
import AppKit
import Network
import WebKit

@MainActor final class Runner: NSObject, WKNavigationDelegate, WKUIDelegate {
  var loaded: CheckedContinuation<String, Never>?
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) { loaded?.resume(returning: "ok"); loaded = nil }
  func webView(_ w: WKWebView, didFail n: WKNavigation!, withError e: Error) { loaded?.resume(returning: "\(e)"); loaded = nil }
  func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) { loaded?.resume(returning: "\(e)"); loaded = nil }
  // 手元の証明書を受け入れる(プロキシは手元だけ)
  func webView(_ w: WKWebView, respondTo c: URLAuthenticationChallenge) async -> (URLSession.AuthChallengeDisposition, URLCredential?) {
    if let t = c.protectionSpace.serverTrust { return (.useCredential, URLCredential(trust: t)) }
    return (.performDefaultHandling, nil)
  }
  func run() async {
    let a = CommandLine.arguments
    let id = UUID(uuidString: a[2])!
    let steps = try! JSONSerialization.jsonObject(with: Data(a[3].utf8)) as! [[Any]]
    if steps.first?.first as? String == "remove" {
      // しまい場所は、WebKit が起きてからでないと消せない
      _ = WKWebView(frame: .zero)
      do { try await WKWebsiteDataStore.remove(forIdentifier: id); print("[true]") } catch { print("[\"\(error)\"]") }
      exit(0)
    }
    let store = WKWebsiteDataStore(forIdentifier: id)
    store.proxyConfigurations = [ProxyConfiguration(httpCONNECTProxy: .hostPort(host: "127.0.0.1", port: NWEndpoint.Port(a[1])!))]
    let conf = WKWebViewConfiguration()
    conf.websiteDataStore = store
    let view = WKWebView(frame: NSRect(x: 0, y: 0, width: 390, height: 844), configuration: conf)
    view.customUserAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1"
    view.navigationDelegate = self
    view.uiDelegate = self
    let window = NSWindow(contentRect: view.frame, styleMask: [.borderless], backing: .buffered, defer: false)
    window.contentView = view
    window.alphaValue = 0.01
    window.ignoresMouseEvents = true
    window.orderFrontRegardless()
    var out: [Any] = []
    for s in steps {
      switch s[0] as! String {
      case "open":
        let answer: String = await withCheckedContinuation { c in loaded = c; view.load(URLRequest(url: URL(string: s[1] as! String)!)) }
        out.append(answer)
      case "wait":
        try? await Task.sleep(for: .seconds((s[1] as! NSNumber).doubleValue)); out.append("")
      case "cookies":
        out.append(await store.httpCookieStore.allCookies().map { ["name": $0.name, "value": $0.value, "secure": $0.isSecure, "httpOnly": $0.isHTTPOnly, "sameSite": $0.sameSitePolicy?.rawValue ?? "", "path": $0.path, "days": ($0.expiresDate?.timeIntervalSinceNow ?? 0) / 86400] as [String: Any] })
      default:
        do { out.append(try await view.callAsyncJavaScript(s[1] as! String, contentWorld: .page) ?? "null") } catch { out.append("ERR \(error)") }
      }
    }
    print(String(data: try! JSONSerialization.data(withJSONObject: out), encoding: .utf8)!)
    exit(0)
  }
}
MainActor.assumeIsolated {
  let app = NSApplication.shared
  app.setActivationPolicy(.accessory)
  let runner = Runner()
  Task { @MainActor in await runner.run() }
  app.run()
}
