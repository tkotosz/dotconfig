// KWin script used by ~/.config/rofi/menus/clipboard-history: prints the active window's
// class to the journal, so the menu knows which app it will paste into.
print("ACTIVE_WINDOW_CLASS " + workspace.activeWindow.resourceClass);
