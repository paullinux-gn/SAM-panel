import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Shell from 'gi://Shell';
import St from 'gi://St';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

function color(settings, key) {
    const value = settings.get_string(key);
    return /^#[0-9a-f]{6}$/i.test(value)
        ? value : settings.get_default_value(key).unpack();
}

export default class SamPanel extends Extension {
    enable() {
        this._settings = this.getSettings();
        this._context = St.ThemeContext.get_for_stage(global.stage);
        this._effect = new Shell.BlurEffect({
            mode: Shell.BlurMode.BACKGROUND, brightness: 1,
        });
        this._backdrop = new St.Widget({reactive: false});
        // Keep the backdrop out of the vertical panel box’s height calculation.
        this._group = new Clutter.Actor({width: 0, height: 0});
        this._group.add_child(this._backdrop);
        this._backdrop.add_effect(this._effect);
        Main.layoutManager.panelBox.insert_child_at_index(this._group, 0);
        const resize = () => this._backdrop.set_size(Main.panel.width, Main.panel.height);
        this._resize = Main.panel.connect('notify::allocation', resize);
        resize();
        Main.panel.add_style_class_name('sam-panel');
        this._dir = GLib.dir_make_tmp('sam-panel-XXXXXX');
        this._changed = this._settings.connect('changed', () => this._update());
        this._scale = this._context.connect('notify::scale-factor', () => this._update());
        this._themeChanged = this._context.connect('notify::theme', () => this._update());
        this._update();
    }

    _update() {
        const s = this._settings;
        const transparency = s.get_int('transparency');
        this._effect.radius = s.get_int('blur') * this._context.scale_factor;
        this._effect.enabled = transparency > 0 && this._effect.radius > 0;

        const rgb = color(s, 'panel-color').slice(1).match(/../g)
            .map(channel => parseInt(channel, 16)).join(',');
        const shadow = s.get_int('shadow') / 100;
        const ink = color(s, 'text-color');
        const fontSize = s.get_int('font-size');
        // Keep the 8px workspace dot at the default 14px text size.
        const dotSize = Math.round(fontSize * 8 / 14);
        const shade = `0 1px 3px rgba(0,0,0,${shadow})`;
        // A scoped stylesheet also covers indicators added after startup.
        const css = `
            #panel.sam-panel, #panel.sam-panel:overview {
                background-color: rgba(${rgb}, ${(100 - transparency) / 100});
                background-image: none;
                box-shadow: none;
            }
            #panel.sam-panel .panel-button,
            #panel.sam-panel StLabel,
            #panel.sam-panel .panel-button StLabel {
                color: ${ink};
                font-size: ${fontSize}px;
                text-shadow: ${shade};
            }
            #panel.sam-panel StIcon,
            #panel.sam-panel .panel-button StIcon {
                icon-shadow: ${shade};
            }
            #panel.sam-panel #panelActivities .workspace-dot {
                background-color: ${ink};
                width: ${dotSize}px;
                height: ${dotSize}px;
                border-radius: ${dotSize}px;
                box-shadow: ${shade};
            }`;
        const theme = this._context.get_theme();
        if (this._css === css && this._theme === theme)
            return;

        this._unload();
        this._file = Gio.File.new_for_path(`${this._dir}/panel.css`);
        GLib.file_set_contents(this._file.get_path(), css);
        this._theme = theme;
        theme.load_stylesheet(this._file);
        this._css = css;
    }

    _unload() {
        if (this._file) {
            this._theme.unload_stylesheet(this._file);
            GLib.unlink(this._file.get_path());
            this._file = this._theme = this._css = null;
        }
    }

    disable() {
        this._settings.disconnect(this._changed);
        this._context.disconnect(this._scale);
        this._context.disconnect(this._themeChanged);
        Main.panel.disconnect(this._resize);
        this._group.destroy();
        this._group = null;
        this._backdrop = null;
        Main.panel.remove_style_class_name('sam-panel');
        this._unload();
        GLib.rmdir(this._dir);
        this._context = this._effect = this._settings = this._dir = null;
    }
}
