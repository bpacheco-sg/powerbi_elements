"use strict";

import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";
import FormattingSettingsCard = formattingSettings.SimpleCard;
import FormattingSettingsSlice = formattingSettings.Slice;
import FormattingSettingsModel = formattingSettings.Model;

class DataPointCardSettings extends FormattingSettingsCard {
    accentColor = new formattingSettings.ColorPicker({
        name: "accentColor",
        displayName: "Accent color",
        value: { value: "#007AFF" } // Apple system blue
    });

    cornerRadius = new formattingSettings.NumUpDown({
        name: "cornerRadius",
        displayName: "Corner radius",
        value: 10
    });

    name: string = "dataPoint";
    displayName: string = "Style";
    slices: FormattingSettingsSlice[] = [this.accentColor, this.cornerRadius];
}

class TextCardSettings extends FormattingSettingsCard {
    fontSize = new formattingSettings.NumUpDown({
        name: "fontSize",
        displayName: "Font size",
        value: 13
    });

    placeholder = new formattingSettings.TextInput({
        name: "placeholder",
        displayName: "Placeholder text",
        value: "Select...",
        placeholder: "Select..."
    });

    name: string = "text";
    displayName: string = "Text";
    slices: FormattingSettingsSlice[] = [this.fontSize, this.placeholder];
}

export class VisualFormattingSettingsModel extends FormattingSettingsModel {
    dataPointCard = new DataPointCardSettings();
    textCard = new TextCardSettings();

    cards = [this.dataPointCard, this.textCard];
}
