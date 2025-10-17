# Migration Guide: From Monolithic to Modular

This guide helps you migrate from the original single-file `visualization-working.html` to the new modular structure.

## 🔄 Key Changes

### Before (Monolithic)
- **Single File**: Everything in `visualization-working.html` (5400+ lines)
- **Global Variables**: All state in global scope
- **Inline Styles**: 700+ lines of CSS embedded in HTML
- **Data Hardcoded**: Ecosystem data embedded in JavaScript

### After (Modular)
- **Multiple Files**: Organized into logical modules
- **ES6 Modules**: Clean imports/exports
- **Separate CSS**: Organized stylesheets with CSS variables
- **External Data**: JSON-based configuration

## 📋 Migration Steps

### Step 1: Install Dependencies
\`\`\`bash
npm install
\`\`\`

### Step 2: Migrate Your Custom Data

If you've modified the ecosystem data in your original file:

1. **Extract your data** from `visualization-working.html` (lines ~1397-1689)
2. **Save to** `src/data/ecosystemData.js`
3. **Format as ES6 module**:
   \`\`\`javascript
   export const defaultEcosystemData = {
       // Your data here
   };
   \`\`\`

### Step 3: Migrate Custom Functions

If you've added custom functions:

1. **Identify the function's purpose**
2. **Choose the appropriate module**:
   - Visualization logic → `src/visualization/`
   - UI interactions → `src/ui/`
   - Data operations → `src/data/`
   - Utilities → `src/utils/`
3. **Create or update the module**
4. **Import in** `src/main.js`

### Step 4: Migrate Custom Styles

1. **Extract custom CSS** from the original file
2. **Add to appropriate stylesheet**:
   - General styles → `styles/main.css`
   - Panel styles → `styles/components/panels.css`
   - Button styles → `styles/components/buttons.css`
   - Form styles → `styles/components/forms.css`

### Step 5: Update Event Handlers

The new structure uses a class-based approach:

**Old way (global functions):**
\`\`\`javascript
function toggleConnections() {
    connectionsEnabled = !connectionsEnabled;
    // ...
}
\`\`\`

**New way (class methods):**
\`\`\`javascript
// In src/main.js
class EcosystemVisualization {
    toggleConnections() {
        this.settings.connectionsEnabled = !this.settings.connectionsEnabled;
        // ...
    }
}
\`\`\`

HTML event handlers now use:
\`\`\`html
onclick="ecosystemApp?.toggleConnections()"
\`\`\`

## 🔍 Mapping Old Code to New Structure

| Old Code Section | New Location | Notes |
|-----------------|--------------|-------|
| CSS Styles (lines 7-754) | `styles/` directory | Split into multiple files |
| HTML Structure (lines 755-1254) | `index.html` | Simplified, cleaner |
| Global Variables (lines 1258-1313) | `src/main.js` class properties | Encapsulated in class |
| Storage Functions (lines 1314-1394) | `src/data/storage.js` | Separate storage module |
| Ecosystem Data (lines 1397-1689) | `src/data/ecosystemData.js` | External data file |
| Scene Setup (lines 1756-1846) | `src/visualization/scene.js` | Scene management module |
| Camera Setup | `src/visualization/camera.js` | Camera management module |
| Entity Creation | `src/visualization/entities.js` | Entity module (to be created) |
| Connection Creation | `src/visualization/connections.js` | Connections module (to be created) |
| UI Functions | `src/ui/` directory | Split by functionality |

## 🎯 Quick Start for Development

1. **Run the development server**:
   \`\`\`bash
   npm run dev
   \`\`\`

2. **Open browser console** and access the app instance:
   \`\`\`javascript
   window.ecosystemApp
   \`\`\`

3. **Make changes** - Vite will hot-reload automatically

## 🛠️ Extending the New Structure

### Adding a New Feature Module

1. **Create the module**:
   \`\`\`javascript
   // src/visualization/myFeature.js
   export class MyFeature {
       constructor(scene) {
           this.scene = scene;
       }
       
       init() {
           // Setup code
       }
   }
   \`\`\`

2. **Import in main.js**:
   \`\`\`javascript
   import { MyFeature } from './visualization/myFeature.js';
   
   // In init() method:
   this.myFeature = new MyFeature(this.sceneManager.getScene());
   this.myFeature.init();
   \`\`\`

### Adding UI Components

1. **Create component module**:
   \`\`\`javascript
   // src/ui/myComponent.js
   export class MyComponent {
       constructor(containerElement) {
           this.container = containerElement;
       }
       
       render() {
           // Render component
       }
   }
   \`\`\`

2. **Add styles**:
   \`\`\`css
   /* styles/components/myComponent.css */
   .my-component {
       /* Styles */
   }
   \`\`\`

3. **Import stylesheet in index.html**

## ⚠️ Common Issues

### Issue: Functions not working
**Solution**: Update function calls to use `ecosystemApp?.methodName()`

### Issue: Styles not applying
**Solution**: Check if CSS file is imported in `index.html`

### Issue: Data not loading
**Solution**: Ensure data is properly exported from `ecosystemData.js`

### Issue: Three.js errors
**Solution**: Check import paths and ensure Three.js is loaded

## 🔄 Rollback Plan

If you need to revert:
1. Your original `visualization-working.html` is unchanged
2. Simply open it directly in a browser
3. All new files are in separate directories

## 📚 Benefits of Migration

1. **Maintainability**: Easier to find and fix issues
2. **Scalability**: Simple to add new features
3. **Performance**: Better code splitting and optimization
4. **Development**: Hot module replacement, better debugging
5. **Collaboration**: Clear structure for team development
6. **Testing**: Easier to unit test individual modules
7. **Build Optimization**: Vite handles bundling and optimization

## 🚀 Next Steps

After migration:
1. Complete remaining module extractions
2. Add TypeScript for better type safety
3. Implement unit tests
4. Add CI/CD pipeline
5. Optimize bundle size
6. Add progressive web app features

## 💡 Tips

- Keep the original file as reference
- Migrate incrementally if needed
- Test thoroughly after each change
- Use version control to track changes
- Document any custom modifications

## 📞 Need Help?

If you encounter issues during migration:
1. Check browser console for errors
2. Verify all imports are correct
3. Ensure all dependencies are installed
4. Compare with original functionality
5. Check the README for additional documentation
