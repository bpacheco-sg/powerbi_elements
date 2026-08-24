"use strict";

import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";
import { VisualFormattingSettingsModel } from "./settings";

import IVisual = powerbi.extensibility.visual.IVisual;
import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisualHost = powerbi.extensibility.visual.IVisualHost;
import DataView = powerbi.DataView;
import IBasicFilter = powerbi.IBasicFilter;
import FilterAction = powerbi.FilterAction;

import "../style/visual.less";

interface Item {
    value: string;
    selected: boolean;
}

export class Visual implements IVisual {
    private host: IVisualHost;
    private target: HTMLElement;
    private formattingSettingsService: FormattingSettingsService;
    private formattingSettings: VisualFormattingSettingsModel;

    private root: HTMLElement;
    private trigger: HTMLElement;
    private triggerLabel: HTMLElement;
    private chevron: HTMLElement;
    private panel: HTMLElement;
    private searchInput: HTMLInputElement;
    private listEl: HTMLElement;
    private clearBtn: HTMLElement;

    private items: Item[] = [];
    private columnTarget: { table: string; column: string } | null = null;
    private isOpen = false;

    constructor(options: VisualConstructorOptions) {
        this.host = options.host;
        this.target = options.element;
        this.formattingSettingsService = new FormattingSettingsService();

        this.buildDom();
        document.addEventListener("click", (e) => {
            if (!this.root.contains(e.target as Node)) {
                this.closePanel();
            }
        });
    }

    private buildDom(): void {
        this.root = document.createElement("div");
        this.root.className = "afs-root";

        this.trigger = document.createElement("button");
        this.trigger.className = "afs-trigger";
        this.trigger.setAttribute("type", "button");

        this.triggerLabel = document.createElement("span");
        this.triggerLabel.className = "afs-trigger-label";
        this.triggerLabel.textContent = "Select...";

        this.chevron = document.createElement("span");
        this.chevron.className = "afs-chevron";
        this.chevron.innerHTML =
            '<svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

        this.trigger.appendChild(this.triggerLabel);
        this.trigger.appendChild(this.chevron);
        this.trigger.addEventListener("click", (e) => {
            e.stopPropagation();
            this.togglePanel();
        });

        this.panel = document.createElement("div");
        this.panel.className = "afs-panel";

        const searchWrap = document.createElement("div");
        searchWrap.className = "afs-search-wrap";
        this.searchInput = document.createElement("input");
        this.searchInput.className = "afs-search";
        this.searchInput.type = "text";
        this.searchInput.placeholder = "Search";
        this.searchInput.addEventListener("input", () => this.renderList());
        searchWrap.appendChild(this.searchInput);

        this.listEl = document.createElement("div");
        this.listEl.className = "afs-list";

        const footer = document.createElement("div");
        footer.className = "afs-footer";
        this.clearBtn = document.createElement("button");
        this.clearBtn.className = "afs-clear";
        this.clearBtn.textContent = "Clear";
        this.clearBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            this.clearSelection();
        });
        footer.appendChild(this.clearBtn);

        this.panel.appendChild(searchWrap);
        this.panel.appendChild(this.listEl);
        this.panel.appendChild(footer);

        this.root.appendChild(this.trigger);
        this.root.appendChild(this.panel);
        this.target.appendChild(this.root);
    }

    private togglePanel(): void {
        this.isOpen ? this.closePanel() : this.openPanel();
    }

    private openPanel(): void {
        this.isOpen = true;
        this.panel.classList.add("afs-open");
        this.trigger.classList.add("afs-active");
        this.searchInput.value = "";
        this.renderList();
        window.setTimeout(() => this.searchInput.focus(), 0);
    }

    private closePanel(): void {
        this.isOpen = false;
        this.panel.classList.remove("afs-open");
        this.trigger.classList.remove("afs-active");
    }

    private renderList(): void {
        const query = this.searchInput.value.trim().toLowerCase();
        this.listEl.innerHTML = "";

        const filtered = this.items.filter((i) =>
            i.value.toLowerCase().includes(query)
        );

        if (filtered.length === 0) {
            const empty = document.createElement("div");
            empty.className = "afs-empty";
            empty.textContent = "No matches";
            this.listEl.appendChild(empty);
            return;
        }

        filtered.forEach((item) => {
            const row = document.createElement("div");
            row.className = "afs-row" + (item.selected ? " afs-row-selected" : "");

            const check = document.createElement("span");
            check.className = "afs-check";
            check.innerHTML = item.selected
                ? '<svg width="12" height="10" viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 5L4.2 8.2L11 1" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
                : "";

            const label = document.createElement("span");
            label.className = "afs-row-label";
            label.textContent = item.value;

            row.appendChild(check);
            row.appendChild(label);

            row.addEventListener("click", (e) => {
                e.stopPropagation();
                item.selected = !item.selected;
                this.renderList();
                this.updateTriggerLabel();
                this.applyFilter();
            });

            this.listEl.appendChild(row);
        });
    }

    private updateTriggerLabel(): void {
        const selected = this.items.filter((i) => i.selected);
        const placeholder = this.formattingSettings?.textCard.placeholder.value || "Select...";

        if (selected.length === 0) {
            this.triggerLabel.textContent = placeholder;
            this.triggerLabel.classList.add("afs-placeholder");
        } else if (selected.length === 1) {
            this.triggerLabel.textContent = selected[0].value;
            this.triggerLabel.classList.remove("afs-placeholder");
        } else {
            this.triggerLabel.textContent = `${selected.length} selected`;
            this.triggerLabel.classList.remove("afs-placeholder");
        }
    }

    private clearSelection(): void {
        this.items.forEach((i) => (i.selected = false));
        this.renderList();
        this.updateTriggerLabel();
        this.applyFilter();
    }

    private applyFilter(): void {
        if (!this.columnTarget) {
            return;
        }
        const selectedValues = this.items.filter((i) => i.selected).map((i) => i.value);

        if (selectedValues.length === 0) {
            this.host.applyJsonFilter(null, "general", "filter", FilterAction.remove);
            return;
        }

        const basicFilter: IBasicFilter = {
            $schema: "https://powerbi.com/product/schema#basic",
            target: this.columnTarget,
            operator: "In",
            values: selectedValues,
            filterType: 1 // BasicFilter
        };

        this.host.applyJsonFilter(basicFilter, "general", "filter", FilterAction.merge);
    }

    public update(options: VisualUpdateOptions): void {
        const dataView: DataView = options.dataViews && options.dataViews[0];

        this.formattingSettings = this.formattingSettingsService.populateFormattingSettingsModel(
            VisualFormattingSettingsModel,
            dataView
        );

        // Apply style settings as CSS variables
        const accent = this.formattingSettings.dataPointCard.accentColor.value.value;
        const radius = this.formattingSettings.dataPointCard.cornerRadius.value;
        const fontSize = this.formattingSettings.textCard.fontSize.value;

        this.root.style.setProperty("--afs-accent", accent);
        this.root.style.setProperty("--afs-radius", `${radius}px`);
        this.root.style.setProperty("--afs-font-size", `${fontSize}px`);

        if (!dataView || !dataView.categorical || !dataView.categorical.categories || dataView.categorical.categories.length === 0) {
            this.items = [];
            this.columnTarget = null;
            this.updateTriggerLabel();
            this.renderList();
            return;
        }

        const category = dataView.categorical.categories[0];
        const source = category.source;

        this.columnTarget = {
            table: source.queryName?.split(".")[0] ?? source.displayName,
            column: source.displayName
        };

        const currentlySelected = new Set(
            this.items.filter((i) => i.selected).map((i) => i.value)
        );

        const uniqueValues = Array.from(
            new Set(category.values.map((v) => (v === null || v === undefined ? "(Blank)" : String(v))))
        ).sort((a, b) => a.localeCompare(b));

        this.items = uniqueValues.map((v) => ({
            value: v,
            selected: currentlySelected.has(v)
        }));

        this.updateTriggerLabel();
        if (this.isOpen) {
            this.renderList();
        }
    }

    public getFormattingModel(): powerbi.visuals.FormattingModel {
        return this.formattingSettingsService.buildFormattingModel(this.formattingSettings);
    }
}
