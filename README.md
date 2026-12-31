**Give each vault its own palette.**

Requires the [ColorChoice theme on GitHub](https://github.com/denissamoylovla/colorchoice). Install and select the theme first. The theme also works on its own.

| Choose a palette | Edit a preset |
| --- | --- |
| ![Palette picker with Lavender selected](./images/palette.png) | ![Name and hex color editor](./images/editor.png) |

## Get started

1. Click the palette icon in the ribbon or run **ColorChoice Palette: Choose palette** in the command palette.
2. Tap or click a color or use the arrow keys and Enter.
3. Select the pencil to edit a name or color. Pick a color or enter six hex digits starting with #. Press **Save** to apply it.
4. To restore one preset, choose **Reset** and then **Save**. **Cancel** discards the draft.

Choose **Obsidian accent** to follow **Settings → Appearance → Accent color**. While enabled, this plugin takes priority over the optional Style Settings dropdown. Disable ColorChoice Palette to use that dropdown again.

## Add the palette button on mobile

In the vault you want to customize, select **ColorChoice** under **Settings → Appearance → Themes**. Enable **ColorChoice Palette** under **Settings → Community plugins**.

### iPhone and Android

1. Open **Settings → Interface → Navigation**.
2. Tap **Add a command**, search for `ColorChoice` and select **ColorChoice Palette: Choose palette**.
3. Close Settings and return to a note. If the keyboard covers the navigation bar, dismiss it.
4. Tap the palette icon on the bottom bar to switch colors. Tap the pencil beside a preset to edit it.

If **Navigation** is unavailable, open the bottom-right menu outside editing mode and look for **Choose ColorChoice palette**. You can also run **ColorChoice Palette: Choose palette** from the command palette.

### iPad

Open the left sidebar and look for the palette icon in the ribbon. If your layout shows a bottom navigation bar, use the steps above where available. In landscape, the editor opens near the top to leave room for the keyboard.

### If a control is hidden

- If the command is missing, check that the plugin is enabled in this vault. If the picker asks for a theme, select ColorChoice in Appearance.
- A floating Android keyboard can cover **Reset** in landscape. Move or dismiss the keyboard to reach it.
- In a very short desktop window, scroll inside the editor or press **Tab** to reach the buttons.

## Manual installation

Download `main.js`, `manifest.json` and `styles.css` from the [same release](https://github.com/denissamoylovla/colorchoice-palette/releases/latest). Put them in `.obsidian/plugins/colorchoice-palette/` inside your vault. Enable ColorChoice Palette under Community plugins.

## Privacy and removal

The plugin stores the selected palette ID and any custom names and colors in its own data.json file. These settings may travel with vault backups or sync. Avoid sensitive information in preset names. Disabling the plugin removes the color override. Removing the plugin folder also removes its saved preferences.

The code uses the Obsidian API for settings and interface controls. It does not read notes, make network requests, collect analytics or load third-party libraries. The links in this guide open external websites only when selected.

## Compatibility

Requires Obsidian 1.16.0 or later. Version 1.1.3 was tested in Obsidian 1.16.2 on macOS. Version 1.1.2 was tested on macOS, Windows 11, Ubuntu 24.04, iPhone, iPad and an Android 15 phone emulator. The minimum version was checked against the 1.16.0 API definitions only.

## Building from source

Edit `src/palette.js` and `src/palette.css`. Run `npm ci` and `npm run build` with Node.js 22 or later. The build copies the source files byte for byte to the repository root without bundling or minification. Run `npm test` to check that the release files match the source.

## License

[MIT](./LICENSE) covers the project code. Obsidian and its interface belong to their respective owners. This independent project is not affiliated with Obsidian.
