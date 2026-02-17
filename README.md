# Concept Mapper - Obsidian Plugin

Create connections between key concepts and their uses throughout subjects in your Obsidian vault.

## Features

- **Automatic Concept Extraction**: Identifies key concepts from capitalized phrases, bold text, and highlighted text across your vault
- **Concept Mapping**: Visualizes relationships between concepts found in your notes
- **Connection Detection**: Tracks which concepts appear together and their relationship strength
- **Search & Filter**: Quickly find concepts and explore their connections
- **Subject Analysis**: Map all concepts within a specific subject or topic

## Installation

1. Clone this repository into your Obsidian plugins folder: `.obsidian/plugins/concept-mapper`
2. Build the plugin:
   ```bash
   npm install
   npm run build
   ```
3. Reload Obsidian and enable the "Concept Mapper" plugin in settings

## Usage

### Opening the Concept Map

Use the command "Open Concept Map" or click the map icon in the ribbon to open the Concept Map view.

### Commands

- **Open Concept Map**: Opens the concept mapping panel
- **Analyze Current File**: Extracts and analyzes concepts from the active file
- **Map Subject Concepts**: Maps all concepts related to a specific subject

### Settings

- **Auto-link concepts**: Automatically create links between discovered concepts
- **Minimum occurrences**: Set the threshold for how many times a concept must appear to be mapped
- **Case sensitive**: Toggle whether concept matching is case-sensitive

## How It Works

1. The plugin scans your vault for markdown files
2. It extracts concepts based on:
   - **Capitalized Phrases**: Multi-word phrases starting with capital letters
   - **Bold Text**: Content within `**bold**` markers
   - **Highlighted Text**: Content within `==highlighted==` markers
3. Concepts are indexed and tracked across files
4. The plugin detects relationships by finding concepts that appear close together in text
5. Connections are weighted based on proximity and frequency

## Concept Extraction Rules

- Minimum concept length: 3 characters
- Capitalized phrases: "Concept Name", "AI Model", "Neural Networks"
- Bold text: `**Important Term**`
- Highlighted text: `==Key Concept==`

## Plugin Structure

```
src/
├── main.ts              # Plugin entry point
├── conceptMapper.ts     # Core concept mapping logic
├── styles.css          # Plugin styles
└── views/
    └── ConceptMapperView.ts  # UI for concept visualization
```

## Development

### Build

```bash
npm run build
```

### Development Mode (Watch)

```bash
npm run dev
```

## Requirements

- Obsidian 0.15.0 or later

## Contributing

Contributions are welcome! Please feel free to submit pull requests or issues.

## License

MIT License - See LICENSE file for details

## Troubleshooting

**No concepts found:**
- Ensure your notes contain properly formatted concepts
- Try adding bold (`**`) or highlighted (`==`) text
- Check the "Minimum occurrences" setting

**Connections not showing:**
- Concepts need to appear within 500 characters of each other to be connected
- Try increasing the connection window size in settings
- Ensure related concepts appear in the same note

**Plugin not loading:**
- Check that all files are properly built (`npm run build`)
- Verify manifest.json is present
- Reload Obsidian (Ctrl+R or Cmd+R)
