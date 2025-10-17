# Quick Start Guide

## 🚀 Running Both Versions

### Original Version (Fully Featured)
Simply open the HTML file in your browser:
\`\`\`bash
open visualization-working.html
\`\`\`
Or use a local server:
\`\`\`bash
npx http-server -p 8081
# Then visit http://localhost:8081/visualization-working.html
\`\`\`

### New Modular Version (In Development)
\`\`\`bash
# Install dependencies (first time only)
npm install

# Run development server
npm run dev
# Opens at http://localhost:3000
\`\`\`

## 🔄 Side-by-Side Comparison

To compare both versions simultaneously:

1. **Terminal 1** - Run the modular version:
\`\`\`bash
npm run dev
# Runs on http://localhost:3000
\`\`\`

2. **Terminal 2** - Run the original version:
\`\`\`bash
npx http-server -p 8081
# Visit http://localhost:8081/visualization-working.html
\`\`\`

Now you can open both in separate browser windows or tabs to compare functionality.

## 📊 Feature Comparison Checklist

Use this checklist to verify features between versions:

### Visual Elements
- [ ] Entities appear as cylinders (original) vs boxes (modular)
- [ ] Connections show as curves (original) vs lines (modular)
- [ ] Layer rings visible (original only)
- [ ] Labels above entities (original only)
- [ ] Glow effects (original only)

### Interactions
- [ ] Hover highlighting (original only)
- [ ] Click selection (original only)
- [ ] Double-click focus (original only)
- [ ] Tooltips (original only)
- [ ] Search functionality (original only)

### Controls
- [ ] Arrow key navigation (original only)
- [ ] View presets (original only)
- [ ] Service layer toggles (original only)
- [ ] Connection toggles (both, but limited in modular)
- [ ] Label toggles (both, but limited in modular)

### UI Panels
- [ ] Entity management (original only)
- [ ] Details panel (original only)
- [ ] Edit interface (original only)
- [ ] Stats display (both)
- [ ] Legend (both)

## 🛠️ Development Workflow

### Making Changes to Modular Version

1. **Edit source files** in `src/` directory
2. **See changes instantly** with hot reload
3. **Check browser console** for errors
4. **Access app instance**: `window.ecosystemApp` in console

### Porting Features from Original

1. **Find the feature** in `visualization-working.html`
2. **Identify the module** it belongs to:
   - Visual → `src/visualization/`
   - UI → `src/ui/`
   - Data → `src/data/`
3. **Copy and adapt** the code:
   - Change global variables to class properties
   - Update function calls to use `this.`
   - Export/import as needed
4. **Test the feature** in the browser

## 📝 Example: Porting a Feature

### Original (Global Function)
\`\`\`javascript
// In visualization-working.html (line ~2600)
window.toggleConnections = function() {
    connectionsEnabled = !connectionsEnabled;
    connectionLines.forEach(line => {
        line.visible = connectionsEnabled;
    });
};
\`\`\`

### Modular (Class Method)
\`\`\`javascript
// In src/main.js
class EcosystemVisualization {
    toggleConnections() {
        this.settings.connectionsEnabled = !this.settings.connectionsEnabled;
        this.connectionLines.forEach(line => {
            line.visible = this.settings.connectionsEnabled;
        });
    }
}
\`\`\`

### HTML Update
\`\`\`html
<!-- Original -->
<button onclick="toggleConnections()">Toggle</button>

<!-- Modular -->
<button onclick="ecosystemApp?.toggleConnections()">Toggle</button>
\`\`\`

## 🔍 Debugging Tips

### Browser DevTools
1. **Console**: Check for errors
2. **Network**: Verify module loading
3. **Sources**: Set breakpoints in modules
4. **Three.js Inspector**: Use Chrome extension

### Common Issues

**Module not loading?**
- Check import paths
- Verify file exists
- Look for typos in import statements

**Function not working?**
- Check if it's been ported
- Verify class method binding
- Update HTML onclick handlers

**Visual glitches?**
- Compare camera settings
- Check scene lighting
- Verify material properties

## 📚 Resources

- [Three.js Documentation](https://threejs.org/docs/)
- [Vite Documentation](https://vitejs.dev/)
- [ES6 Modules Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)

## 💡 Pro Tips

1. **Keep both versions open** during development
2. **Use the original as reference** for exact behavior
3. **Port incrementally** - one feature at a time
4. **Test frequently** to catch issues early
5. **Commit often** to track progress
6. **Document changes** in code comments

## 🎯 Current Status

As of now:
- ✅ **Project structure** is complete
- ✅ **Build system** is configured
- ✅ **Basic visualization** works
- ⚠️ **Core features** need porting (~30% complete)
- ❌ **Advanced features** not started

Focus on getting core visualization features working first before moving to advanced UI and interactions.
