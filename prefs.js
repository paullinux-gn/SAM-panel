import Adw from 'gi://Adw';
import Gdk from 'gi://Gdk';
import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk';
import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

function slider(group, settings, key, title, unit) {
    const [min, max] = settings.settings_schema.get_key(key).get_range().deepUnpack()[1].deepUnpack();
    const adjustment = new Gtk.Adjustment({lower: min, upper: max,
        step_increment: 1, page_increment: unit === '%' ? 10 : 2});
    const scale = new Gtk.Scale({adjustment, digits: 0, round_digits: 0,
        width_request: 165, valign: Gtk.Align.CENTER});
    const label = new Gtk.Label({width_chars: 6, xalign: 1, css_classes: ['numeric']});
    const row = new Adw.ActionRow({title, activatable_widget: scale});
    row.add_suffix(scale);
    row.add_suffix(label);
    group.add(row);
    const refresh = () => label.label = Math.round(adjustment.value) + unit;
    adjustment.connect('value-changed', refresh);
    settings.bind(key, adjustment, 'value', Gio.SettingsBindFlags.DEFAULT);
    refresh();
}

function picker(group, settings, key, title) {
    const dialog = new Gtk.ColorDialog({title, with_alpha: false});
    const button = new Gtk.ColorDialogButton({dialog, valign: Gtk.Align.CENTER});
    const row = new Adw.ActionRow({title, activatable_widget: button});
    row.add_suffix(button);
    group.add(row);
    const refresh = () => {
        const rgba = new Gdk.RGBA();
        if (!rgba.parse(settings.get_string(key)))
            rgba.parse(settings.get_default_value(key).unpack());
        if (!button.rgba.equal(rgba))
            button.rgba = rgba;
    };
    refresh();
    settings.connect(`changed::${key}`, refresh);
    button.connect('notify::rgba', () => {
        const {red, green, blue} = button.rgba;
        const hex = [red, green, blue].map(c =>
            Math.round(c * 255).toString(16).padStart(2, '0')).join('');
        settings.set_string(key, '#' + hex);
    });
}

export default class SamPanelPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();
        window.set_default_size(540, 610);
        const page = new Adw.PreferencesPage({title: 'Appearance', icon_name: 'preferences-desktop-appearance-symbolic'});
        window.add(page);
        const background = new Adw.PreferencesGroup({title: 'Panel background',
            description: 'Increase transparency to reveal more of the blurred desktop.'});
        page.add(background);
        picker(background, settings, 'panel-color', 'Panel color');
        slider(background, settings, 'transparency', 'Transparency', '%');
        slider(background, settings, 'blur', 'Blur strength', ' px');

        const text = new Adw.PreferencesGroup({title: 'Panel text'});
        page.add(text);
        slider(text, settings, 'font-size', 'Font size', ' px');
        picker(text, settings, 'text-color', 'Text color');
        slider(text, settings, 'shadow', 'Shadow strength', '%');

        const actions = new Adw.PreferencesGroup();
        const reset = new Gtk.Button({label: 'Restore Defaults', halign: Gtk.Align.CENTER,
            css_classes: ['pill']});
        reset.connect('clicked', () => {
            for (const key of settings.settings_schema.list_keys())
                settings.reset(key);
        });
        actions.add(reset);
        page.add(actions);
    }
}
