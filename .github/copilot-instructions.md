# Concept Mapper Plugin - Development Guide

This is an Obsidian plugin that creates connections between key concepts and their uses throughout a subject.

## Project Overview

- **Type**: Obsidian Plugin
- **Language**: TypeScript
- **Build Tool**: esbuild
- **Package Manager**: npm

## Architecture

### Core Components

1. **conceptMapper.ts** - Core concept mapping engine
   - Extracts concepts from markdown content
   - Maintains concept and connection indices
   - Detects relationships between concepts

2. **main.ts** - Plugin entry point
   - Registers commands and views
   - Manages settings
   - Handles file indexing events

3. **views/ConceptMapperView.ts** - UI component
   - Renders concept map visualization
   - Provides filtering and search
   - Displays related concepts and connections

### Key Features

- Automatic concept extraction from capitalized phrases, bold, and highlighted text
- Connection detection based on concept proximity
- Real-time indexing of vault changes
- Configurable concept detection thresholds
- Interactive concept map view with filtering

## Building & Running

```bash
# Install dependencies
npm install

# Development (watch mode)
npm run dev

# Production build
npm run build
```

The plugin builds to `main.js` which is loaded by Obsidian.

## File Structure

```
waterhole/
├── manifest.json           # Obsidian plugin manifest
├── package.json           # Node.js project config
├── tsconfig.json          # TypeScript config
├── esbuild.config.mjs     # Build configuration
├── src/
│   ├── main.ts           # Plugin entry point
│   ├── conceptMapper.ts   # Core mapping engine
│   ├── styles.css        # Plugin styles
│   └── views/
│       └── ConceptMapperView.ts  # UI view
└── README.md             # User documentation
```

## Development Tasks

When working on this plugin:

1. **Adding Features**: Extend `conceptMapper.ts` for logic, `ConceptMapperView.ts` for UI
2. **Modifying Settings**: Update `ConceptMapperSettings` interface and settings tab
3. **Styling**: Add CSS to `styles.css` with proper Obsidian theme variables
4. **Commands**: Register new commands in the `onload()` method of main plugin class

## Testing the Plugin

1. Place built plugin files in test vault `.obsidian/plugins/concept-mapper/`
2. Reload Obsidian (Ctrl/Cmd + R)
3. Enable plugin in settings
4. Use commands or open the Concept Map view

## Key Obsidian APIs Used

- `Plugin` - Base plugin class
- `ItemView` - Custom view type
- `TFile` - File representation
- `App.vault` - Vault operations
- `WorkspaceLeaf` - View container

## Next Steps for Enhancement

- Add export options (JSON, CSV, graph visualization)
- Implement concept hierarchy/taxonomy
- Add machine learning-based concept detection
- Create bidirectional links between related concepts
- Add graph visualization using canvas/d3
- Implement concept merging/deduplication
