import { App, Plugin, PluginSettingTab, Setting, TFile, TFolder } from 'obsidian';
import { ConceptMapper } from './conceptMapper';
import { ConceptMapperView, VIEW_TYPE_CONCEPT_MAP } from './views/ConceptMapperView';

export interface ConceptMapperSettings {
	autoLink: boolean;
	minOccurrences: number;
	caseSensitive: boolean;
	excludeFolders: string[];
}

const DEFAULT_SETTINGS: ConceptMapperSettings = {
	autoLink: true,
	minOccurrences: 2,
	caseSensitive: false,
	excludeFolders: [],
};

export default class ConceptMapperPlugin extends Plugin {
	settings: ConceptMapperSettings;
	conceptMapper: ConceptMapper;

	async onload() {
		await this.loadSettings();

		this.conceptMapper = new ConceptMapper(this.app, this.settings);

		// Register the view type
		this.registerView(VIEW_TYPE_CONCEPT_MAP, (leaf) => new ConceptMapperView(leaf, this.conceptMapper));

		// Add commands
		this.addCommand({
			id: 'concept-mapper-open-view',
			name: 'Open Concept Map',
			callback: () => this.activateView(),
		});

		this.addCommand({
			id: 'concept-mapper-analyze-file',
			name: 'Analyze Current File',
			editorCallback: (editor, view) => {
				const content = editor.getDoc().getValue();
				const concepts = this.conceptMapper.extractConcepts(content);
				console.log('Extracted concepts:', concepts);
			},
		});

		this.addCommand({
			id: 'concept-mapper-map-subject',
			name: 'Map Subject Concepts',
			callback: () => {
				this.conceptMapper.mapSubjectConcepts();
			},
		});

		// Add settings tab
		this.addSettingTab(new ConceptMapperSettingTab(this.app, this));

		// Listen for file changes
		this.registerEvent(
			this.app.vault.on('modify', (file) => {
				if (file instanceof TFile && file.extension === 'md') {
					this.conceptMapper.indexFile(file);
				}
			})
		);

		this.registerEvent(
			this.app.vault.on('delete', (file) => {
				if (file instanceof TFile && file.extension === 'md') {
					this.conceptMapper.removeFileIndex(file.path);
				}
			})
		);

		console.log('Concept Mapper plugin loaded');
	}

	onunload() {
		this.app.workspace.detachLeavesOfType(VIEW_TYPE_CONCEPT_MAP);
		console.log('Concept Mapper plugin unloaded');
	}

	async activateView() {
		const { workspace } = this.app;

		let leaf = workspace.getLeavesOfType(VIEW_TYPE_CONCEPT_MAP)[0];
		if (!leaf) {
			leaf = workspace.getLeaf('split');
			await leaf.setViewState({
				type: VIEW_TYPE_CONCEPT_MAP,
				active: true,
			});
		}

		workspace.revealLeaf(leaf);
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}

class ConceptMapperSettingTab extends PluginSettingTab {
	plugin: ConceptMapperPlugin;

	constructor(app: App, plugin: ConceptMapperPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;

		containerEl.empty();

		new Setting(containerEl)
			.setName('Auto-link concepts')
			.setDesc('Automatically link concepts found in vault')
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.autoLink).onChange(async (value) => {
					this.plugin.settings.autoLink = value;
					await this.plugin.saveSettings();
				})
			);

		new Setting(containerEl)
			.setName('Minimum occurrences')
			.setDesc('Minimum number of times a concept must appear to be mapped')
			.addSlider((slider) =>
				slider
					.setLimits(1, 10, 1)
					.setValue(this.plugin.settings.minOccurrences)
					.onChange(async (value) => {
						this.plugin.settings.minOccurrences = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('Case sensitive')
			.setDesc('Consider concept matching as case-sensitive')
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.caseSensitive).onChange(async (value) => {
					this.plugin.settings.caseSensitive = value;
					await this.plugin.saveSettings();
				})
			);
	}
}
