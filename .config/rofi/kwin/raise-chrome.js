// KWin script used by ~/.bin/open-url: brings the most recently used Chrome window to the
// front (KWin's focus-stealing protection otherwise keeps it in the background).
var chromeWindows = workspace.stackingOrder.filter(function (w) {
    return w.resourceClass === "google-chrome" && w.normalWindow;
});
if (chromeWindows.length > 0) {
    workspace.activeWindow = chromeWindows[chromeWindows.length - 1]; // top of the stack
}
