# SAM-panel

A GNOME Shell 51 extension for the top bar. Open Extensions → SAM-panel → Preferences to adjust the background and text while the extension is enabled.

**Blur at 32 px**

![GNOME top panel with blurred wallpaper, white workspace dots and clock](screenshots/panel.png)

**Blur off**

![Same panel with sharp wallpaper visible through the top bar](screenshots/panel-clear.png)

<p align="center">
  <img src="screenshots/preferences.png" width="590" alt="SAM-panel preferences showing background color, transparency, blur, font size, text color and shadow strength">
</p>

The Activities button’s workspace dots scale with the font size and use the text color and shadow strength.

Transparency controls the panel tint. At 100% the tint disappears and blur remains visible. At 0% the panel is opaque and blur is suspended. Set blur to zero for a clear background. Shadow strength controls the black shadow behind panel text, standard status icons and workspace dots. Symbolic icons may inherit the text color. Menus retain their theme.

Disable other top-panel blur effects before enabling SAM-panel. Large text can clip in themes with short panels.

## Install the release

Download [SAM-panel 1.2](https://github.com/paullinux-gn/SAM-panel/releases/download/v1.2/SAM-panel-1.2.shell-extension.zip) and run this command in the download folder.

```sh
gnome-extensions install --force SAM-panel-1.2.shell-extension.zip
```

Log out and back in, then enable SAM-panel in Extensions.

## Build and install

Run these commands from the source directory.

```sh
glib-compile-schemas --strict schemas
gnome-extensions pack --force .
gnome-extensions install sam-panel@paullinux-gn.shell-extension.zip
```

Log out and back in for GNOME Shell to discover the extension. Enable SAM-panel in Extensions. Disabling it removes the blur and styling while retaining preferences.
