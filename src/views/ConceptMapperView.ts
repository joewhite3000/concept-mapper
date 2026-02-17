import { ItemView, WorkspaceLeaf, MarkdownView } from 'obsidian';
import { ConceptMapper, Concept, ConceptConnection } from '../conceptMapper';

export const VIEW_TYPE_CONCEPT_MAP = 'concept-map-view';

export class ConceptMapperView extends ItemView {
	private conceptMapper: ConceptMapper;

	constructor(leaf: WorkspaceLeaf, conceptMapper: ConceptMapper) {
		super(leaf);
		this.conceptMapper = conceptMapper;
	}

	getViewType() {
		return VIEW_TYPE_CONCEPT_MAP;
	}

	getDisplayText() {
		return 'Concept Map';
	}

	async onOpen() {
		const container = this.containerEl.children[1];
		container.empty();
		container.createEl('div', { cls: 'concept-map-container' });

		this.render();
	}

	private render() {
		const container = this.containerEl.querySelector('.concept-map-container') as HTMLElement;
		if (!container) return;

		const { concepts, connections } = this.conceptMapper.getConceptMap();

		// Create header
		const header = container.createEl('div', { cls: 'concept-map-header' });
		header.createEl('h2', { text: 'Concept Map' });
		header.createEl('p', {
			text: `${concepts.length} concepts found, ${connections.length} connections`,
		});

		// Create filter input
		const filterContainer = container.createEl('div', { cls: 'concept-map-filters' });
		const filterInput = filterContainer.createEl('input', {
			cls: 'concept-map-filter-input',
		});
		filterInput.type = 'text';
		filterInput.placeholder = 'Filter concepts...';

		// Create concept list
		const conceptList = container.createEl('div', { cls: 'concept-map-list' });

		const renderConcepts = (filter: string = '') => {
			conceptList.empty();

			const filtered = concepts
				.filter((c) =>
					filter === '' || c.name.toLowerCase().includes(filter.toLowerCase())
				)
				.sort((a, b) => b.frequency - a.frequency);

			if (filtered.length === 0) {
				conceptList.createEl('div', {
					text: 'No concepts found',
					cls: 'concept-map-empty',
				});
				return;
			}

			for (const concept of filtered) {
				this.renderConceptItem(conceptList, concept, connections);
			}
		};

		filterInput.addEventListener('input', (e) => {
			renderConcepts((e.target as HTMLInputElement).value);
		});

		renderConcepts();
	}

	private renderConceptItem(
		container: HTMLElement,
		concept: Concept,
		connections: ConceptConnection[]
	) {
		const item = container.createEl('div', { cls: 'concept-item' });

		// Concept header
		const header = item.createEl('div', { cls: 'concept-item-header' });
		header.createEl('span', {
			text: concept.name,
			cls: 'concept-name',
		});
		header.createEl('span', {
			text: `${concept.frequency}`,
			cls: 'concept-frequency',
		});

		// Related concepts
		const relatedConcepts = connections
			.filter(
				(c) =>
					c.fromConcept === concept.name || c.toConcept === concept.name
			)
			.sort((a, b) => b.strength - a.strength);

		if (relatedConcepts.length > 0) {
			const relatedContainer = item.createEl('div', { cls: 'concept-related' });
			relatedContainer.createEl('div', {
				text: 'Related to:',
				cls: 'concept-related-label',
			});

			const relatedList = relatedContainer.createEl('ul', { cls: 'concept-related-list' });

			for (const connection of relatedConcepts.slice(0, 5)) {
				const relatedConcept =
					connection.fromConcept === concept.name
						? connection.toConcept
						: connection.fromConcept;

				const li = relatedList.createEl('li');
				const link = li.createEl('a', {
					text: relatedConcept,
					cls: 'concept-link',
				});
				link.href = '#';
				link.addEventListener('click', (e) => {
					e.preventDefault();
					// Scroll to concept
					const target = container.querySelector(
						`[data-concept="${relatedConcept}"]`
					);
					if (target) {
						target.scrollIntoView({ behavior: 'smooth' });
					}
				});

				li.createEl('span', {
					text: `(${connection.strength.toFixed(2)})`,
					cls: 'connection-strength',
				});
			}
		}

		// Files where concept appears
		const filesContainer = item.createEl('div', { cls: 'concept-files' });
		filesContainer.createEl('div', {
			text: `Files: ${concept.files.length}`,
			cls: 'concept-files-label',
		});

		const filesList = filesContainer.createEl('ul', { cls: 'concept-files-list' });
		for (const file of concept.files.slice(0, 3)) {
			const li = filesList.createEl('li');
			const link = li.createEl('a', {
				text: file,
				cls: 'file-link',
			});
			link.href = '#';
			link.addEventListener('click', (e) => {
				e.preventDefault();
				this.app.workspace.openLinkText(file, '', false);
			});
		}

		if (concept.files.length > 3) {
			filesList.createEl('li', {
				text: `+${concept.files.length - 3} more`,
				cls: 'concept-files-more',
			});
		}

		item.setAttribute('data-concept', concept.name);
	}

	onClose() {
		return Promise.resolve();
	}
}
