const { Plugin, Modal, Notice, setIcon } = require("obsidian");

const choices = [
  ["mint", "Mint", "#AADACA"],
  ["lavender", "Lavender", "#C9B8EA"],
  ["blue", "Smoky Blue", "#A8C4E5"],
  ["sand", "Sand", "#E3C79E"],
  ["rose", "Dusty Rose", "#E6B2C3"],
  ["bordeaux", "Bordeaux", "#8C2946"],
  ["fire", "Fire", "#F05A24"],
  ["accent", "Obsidian accent", "Settings → Appearance"],
];

const hex = /^#[0-9a-f]{6}$/i;

function validPreset(value) {
  return typeof value?.name === "string" && value.name.trim().length > 0
    && value.name.length <= 40 && typeof value.color === "string" && hex.test(value.color);
}

class PaletteModal extends Modal {
  constructor(plugin) {
    super(plugin.app);
    this.plugin = plugin;
  }

  async save(palette, presets) {
    if (this.pending) return false;
    this.pending = true;
    try {
      await this.plugin.saveData({ palette, presets });
      if (this.plugin.dialog !== this) return false;
      this.plugin.presets = presets;
      this.plugin.apply(palette);
      return true;
    } catch {
      new Notice("Could not save your palette. Check vault permissions.");
      return false;
    } finally {
      this.pending = false;
    }
  }

  onOpen() {
    this.stopTracking?.();
    this.setTitle("ColorChoice Palette");
    this.contentEl.empty();
    this.modalEl.addClass("colorchoice-palette-modal");
    const rows = this.contentEl.createDiv("colorchoice-palette-list");
    for (const [id, label, detail] of choices) {
      const preset = this.plugin.presets[id];
      const name = preset?.name ?? label;
      const color = preset?.color ?? detail;
      const row = rows.createDiv("colorchoice-palette-row");
      const button = row.createEl("button", {
        cls: "colorchoice-palette-choice",
        attr: { type: "button", "aria-pressed": String(this.plugin.choice === id) },
      });
      const dot = button.createSpan({ cls: "colorchoice-palette-dot colorchoice-palette-" + id });
      if (preset) dot.style.setProperty("--colorchoice-palette-color", color);
      button.createSpan({ text: name, cls: "colorchoice-palette-name" });
      button.createEl("small", { text: color });
      const marker = button.createSpan("colorchoice-palette-check");
      if (this.plugin.choice === id) setIcon(marker, "check");
      button.onclick = async () => {
        if (await this.save(id, this.plugin.presets)) this.close();
      };
      if (id !== "accent") {
        const edit = row.createEl("button", {
          cls: "colorchoice-palette-edit", attr: { type: "button", "aria-label": "Edit " + name },
        });
        setIcon(edit, "pencil");
        edit.onclick = () => this.edit(id, name, color);
      }
    }
    rows.onkeydown = (event) => {
      const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
      if (!step) return;
      const target = event.target;
      if (!(target instanceof rows.ownerDocument.defaultView.Element)) return;
      const row = target.closest(".colorchoice-palette-row");
      const buttons = Array.from(rows.querySelectorAll("button")).filter(button => button.classList.contains("colorchoice-palette-choice"));
      const current = buttons.find(button => button.parentElement === row);
      if (!current) return;
      event.preventDefault();
      buttons[(buttons.indexOf(current) + step + buttons.length) % buttons.length].focus();
    };
    const selected = rows.querySelector('[aria-pressed="true"]');
    rows.ownerDocument.defaultView.requestAnimationFrame(() => {
      if (selected instanceof rows.ownerDocument.defaultView.HTMLElement && selected.isConnected) selected.focus();
    });
  }

  edit(id, name, color) {
    this.contentEl.empty();
    this.setTitle("Edit palette");
    const form = this.contentEl.createEl("form", { cls: "colorchoice-palette-form" });
    const fields = form.createDiv("colorchoice-palette-fields");
    const title = fields.createEl("label", { text: "Name" });
    const input = title.createEl("input", { attr: { type: "text", maxlength: "40", required: "" } });
    input.value = name;
    const field = fields.createDiv();
    field.createDiv({ text: "Color" });
    const controls = field.createDiv("colorchoice-palette-controls");
    const picker = controls.createEl("input", { attr: { type: "color", "aria-label": "Choose color" } });
    const code = controls.createEl("input", {
      attr: { type: "text", "aria-label": "Hex color", placeholder: "#AADACA", maxlength: "7" },
    });
    picker.value = code.value = color;
    picker.oninput = () => { code.value = picker.value.toUpperCase(); };
    code.oninput = () => { if (hex.test(code.value)) picker.value = code.value; };
    const actions = form.createDiv("colorchoice-palette-controls");
    const reset = actions.createEl("button", { text: "Reset", attr: { type: "button" } });
    reset.onclick = () => {
      const [, originalName, originalColor] = choices.find(([key]) => key === id);
      input.value = originalName;
      picker.value = code.value = originalColor;
    };
    actions.createEl("button", { text: "Cancel", attr: { type: "button" } }).onclick = () => this.onOpen();
    actions.createEl("button", { text: "Save", cls: "mod-cta", attr: { type: "submit" } });
    form.onsubmit = async (event) => {
      event.preventDefault();
      const value = { name: input.value.trim(), color: code.value.trim().toUpperCase() };
      if (!validPreset(value)) {
        new Notice("Enter a name and a six-digit color such as #AADACA.");
        (value.name ? code : input).focus();
        return;
      }
      const presets = { ...this.plugin.presets, [id]: value };
      if (choices.some(([key, n, c]) => key === id && n === value.name && c === value.color)) {
        delete presets[id];
      }
      if (await this.save(this.plugin.choice, presets)) this.onOpen();
    };
    const doc = form.ownerDocument;
    if (!doc.body.classList.contains("is-phone") && !doc.body.classList.contains("is-mobile")) {
      input.focus();
      input.select();
      return;
    }

    // Leave the keyboard closed until the user selects a text field.
    this.containerEl.addClass("colorchoice-palette-editing");
    const view = doc.defaultView;
    const viewport = view.visualViewport;
    const update = () => {
      const top = viewport?.offsetTop ?? 0;
      const height = viewport?.height ?? view.innerHeight;
      this.modalEl.style.setProperty("--cc-visible-top", top + "px");
      this.modalEl.style.setProperty("--cc-visible-height", height + "px");
    };
    // Keep the dialog steady while a tap moves focus from a field to Save.
    const pin = () => this.modalEl.addClass("colorchoice-palette-pinned");
    input.onfocus = code.onfocus = pin;
    update();
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    view.addEventListener("resize", update);
    this.stopTracking = () => {
      this.containerEl.removeClass("colorchoice-palette-editing");
      this.modalEl.removeClass("colorchoice-palette-pinned");
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      view.removeEventListener("resize", update);
      this.modalEl.style.removeProperty("--cc-visible-top");
      this.modalEl.style.removeProperty("--cc-visible-height");
      this.stopTracking = null;
    };
  }

  onClose() {
    this.stopTracking?.();
    this.contentEl.empty();
  }
}

module.exports = class ColorChoicePalette extends Plugin {
  async onload() {
    const saved = await this.loadData();
    this.presets = {};
    for (const [id] of choices) {
      const value = saved?.presets?.[id];
      if (id !== "accent" && validPreset(value)) {
        this.presets[id] = { name: value.name.trim(), color: value.color };
      }
    }
    const initial = choices.find(([id]) => id === saved?.palette)
      || choices.find(([id]) => this.app.workspace.containerEl.ownerDocument.body.classList.contains("colorchoice-" + id));
    this.apply(initial?.[0] || "accent");
    this.registerEvent(this.app.workspace.on("window-open", (_, win) => {
      this.paint(win.document.body, this.choice);
    }));
    this.dialog = new PaletteModal(this);
    const open = () => {
      if (!activeWindow.getComputedStyle(activeDocument.body).getPropertyValue("--colorchoice-base")) {
        new Notice("Choose ColorChoice in Settings → Appearance → Themes first.");
        return;
      }
      this.dialog.open();
    };
    this.addRibbonIcon("palette", "Choose ColorChoice palette", open);
    this.addCommand({ id: "choose-palette", name: "Choose palette", icon: "palette", callback: open });
  }

  bodies() {
    const workspace = this.app.workspace;
    const bodies = new Set([workspace.containerEl.ownerDocument.body]);
    workspace.iterateAllLeaves(leaf => { bodies.add(leaf.getContainer().doc.body); });
    return bodies;
  }

  paint(body, id) {
    if (this.choice) body.removeClass("colorchoice-palette-" + this.choice);
    const color = id && this.presets[id]?.color;
    if (color) body.style.setProperty("--colorchoice-palette-custom", color);
    else body.style.removeProperty("--colorchoice-palette-custom");
    if (id) body.addClass("colorchoice-palette-" + id);
  }

  apply(id) {
    for (const body of this.bodies()) this.paint(body, id);
    this.choice = id;
  }

  onunload() {
    this.dialog?.close();
    this.dialog = null;
    for (const body of this.bodies()) this.paint(body, null);
  }
};
