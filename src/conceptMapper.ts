import { App, TFile, Vault, getFrontMatterInfo } from 'obsidian';
import { ConceptMapperSettings } from './main';

export interface Concept {
	name: string;
	serverId: string;
	frequency: number;
	files: string[];
	context: string[];
	relatedConcepts: string[];
}

export interface ConceptConnection {
	fromConcept: string;
	toConcept: string;
	strength: number;
	files: string[];
}

export class ConceptMapper {
	private app: App;
	private settings: ConceptMapperSettings;
	private conceptIndex: Map<string, Concept> = new Map();
	private connections: Map<string, ConceptConnection> = new Map();
	private fileIndex: Map<string, string[]> = new Map(); // file path -> concepts

	constructor(app: App, settings: ConceptMapperSettings) {
		this.app = app;
		this.settings = settings;
		this.initializeIndex();
	}

	private async initializeIndex() {
		// Index all markdown files
		const files = this.app.vault.getMarkdownFiles();
		for (const file of files) {
			if (!this.isExcluded(file)) {
				await this.indexFile(file);
			}
		}
	}

	private isExcluded(file: TFile): boolean {
		for (const excludeFolder of this.settings.excludeFolders) {
			if (file.path.startsWith(excludeFolder)) {
				return true;
			}
		}
		return false;
	}

	async indexFile(file: TFile) {
		try {
			const content = await this.app.vault.read(file);
			const concepts = this.extractConcepts(content);
			this.fileIndex.set(file.path, concepts);

			// Update concept index
			for (const concept of concepts) {
				const normalized = this.normalizeConcept(concept);
				if (!this.conceptIndex.has(normalized)) {
					this.conceptIndex.set(normalized, {
						name: concept,
						serverId: `concept-${normalized}`,
						frequency: 0,
						files: [],
						context: [],
						relatedConcepts: [],
					});
				}

				const conceptData = this.conceptIndex.get(normalized)!;
				conceptData.frequency++;
				if (!conceptData.files.includes(file.path)) {
					conceptData.files.push(file.path);
				}
			}

			// Extract connections between concepts
			this.extractConnections(content, concepts, file.path);
		} catch (error) {
			console.error(`Error indexing file ${file.path}:`, error);
		}
	}

	removeFileIndex(filePath: string) {
		const concepts = this.fileIndex.get(filePath) || [];
		this.fileIndex.delete(filePath);

		// Update concept index
		for (const concept of concepts) {
			const normalized = this.normalizeConcept(concept);
			const conceptData = this.conceptIndex.get(normalized);
			if (conceptData) {
				conceptData.frequency--;
				conceptData.files = conceptData.files.filter((f) => f !== filePath);

				// Remove concept if no longer used
				if (conceptData.frequency <= 0) {
					this.conceptIndex.delete(normalized);
				}
			}
		}
	}

	extractConcepts(content: string): string[] {
		const concepts: Set<string> = new Set();

		// Remove frontmatter
		const frontmatterInfo = getFrontMatterInfo(content);
		let text = content;
		if (frontmatterInfo.exists && frontmatterInfo.end_index) {
			text = content.slice(frontmatterInfo.end_index);
		}

		// Extract capitalized phrases (basic concept detection)
		const capitalizedRegex = /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\b/g;
		let match;
		while ((match = capitalizedRegex.exec(text)) !== null) {
			const concept = match[1];
			if (concept.length > 2) {
				concepts.add(concept);
			}
		}

		// Extract **bold** text as concepts
		const boldRegex = /\*\*([^*]+)\*\*/g;
		while ((match = boldRegex.exec(text)) !== null) {
			const concept = match[1].trim();
			if (concept.length > 2) {
				concepts.add(concept);
			}
		}

		// Extract ==highlighted== text as concepts
		const highlightRegex = /==([^=]+)==/g;
		while ((match = highlightRegex.exec(text)) !== null) {
			const concept = match[1].trim();
			if (concept.length > 2) {
				concepts.add(concept);
			}
		}

		return Array.from(concepts);
	}

	private extractConnections(content: string, concepts: string[], filePath: string) {
		// Find which concepts appear close together in the text
		const positions: Array<{ concept: string; position: number }> = [];

		for (const concept of concepts) {
			const regex = new RegExp(this.escapeRegex(concept), 'gi');
			let match;
			while ((match = regex.exec(content)) !== null) {
				positions.push({ concept, position: match.index });
			}
		}

		// Sort by position
		positions.sort((a, b) => a.position - b.position);

		// Create connections for concepts that appear near each other
		const windowSize = 500; // characters
		for (let i = 0; i < positions.length; i++) {
			for (let j = i + 1; j < positions.length; j++) {
				const distance = positions[j].position - positions[i].position;
				if (distance < windowSize) {
					this.addConnection(
						positions[i].concept,
						positions[j].concept,
						1 / (distance + 1),
						filePath
					);
				} else {
					break;
				}
			}
		}
	}

	private addConnection(from: string, to: string, strength: number, filePath: string) {
		const key = [this.normalizeConcept(from), this.normalizeConcept(to)].sort().join('->');

		if (!this.connections.has(key)) {
			this.connections.set(key, {
				fromConcept: from,
				toConcept: to,
				strength: 0,
				files: [],
			});
		}

		const connection = this.connections.get(key)!;
		connection.strength += strength;
		if (!connection.files.includes(filePath)) {
			connection.files.push(filePath);
		}

		// Update related concepts
		const normalizedFrom = this.normalizeConcept(from);
		const normalizedTo = this.normalizeConcept(to);
		const fromConcept = this.conceptIndex.get(normalizedFrom);
		const toConcept = this.conceptIndex.get(normalizedTo);

		if (fromConcept && !fromConcept.relatedConcepts.includes(to)) {
			fromConcept.relatedConcepts.push(to);
		}
		if (toConcept && !toConcept.relatedConcepts.includes(from)) {
			toConcept.relatedConcepts.push(from);
		}
	}

	private normalizeConcept(concept: string): string {
		const normalized = concept.trim().toLowerCase();
		return this.settings.caseSensitive ? concept.trim() : normalized;
	}

	private escapeRegex(text: string): string {
		return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	}

	mapSubjectConcepts() {
		const significantConcepts = Array.from(this.conceptIndex.values())
			.filter((c) => c.frequency >= this.settings.minOccurrences)
			.sort((a, b) => b.frequency - a.frequency);

		return significantConcepts;
	}

	getConceptMap() {
		return {
			concepts: Array.from(this.conceptIndex.values()),
			connections: Array.from(this.connections.values()),
		};
	}

	getConcept(name: string): Concept | undefined {
		return this.conceptIndex.get(this.normalizeConcept(name));
	}

	getConceptsByFile(filePath: string): Concept[] {
		const conceptNames = this.fileIndex.get(filePath) || [];
		return conceptNames
			.map((name) => this.conceptIndex.get(this.normalizeConcept(name)))
			.filter((c): c is Concept => c !== undefined);
	}
}
