# LeetCode Guider - Configuration Guide

## 🔧 Setup Instructions

### 1. API Key Configuration

#### Gemini API Key (Required)
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the generated key
5. Open the LeetCode Guider extension popup
6. Paste your API key in the configuration panel

#### Supported Models
- **Gemini 2.5 Flash Lite**: Fastest, best for quick hints
- **Gemini 2.5 Flash**: Balanced speed and quality  
- **Gemini 2.5 Pro**: Best for complex problem analysis

### 2. Extension Installation

#### Development Setup
```bash
# Clone the repository
git clone https://github.com/yourusername/leetcode-guider.git
cd leetcode-guider

# Install dependencies
npm install

# Build the extension
npm run build

# Load in Chrome
# 1. Open chrome://extensions/
# 2. Enable "Developer mode"
# 3. Click "Load unpacked"
# 4. Select the 'dist' folder
```

#### Production Installation
1. Download the extension from Chrome Web Store (coming soon)
2. Click "Add to Chrome"
3. Pin the extension to your toolbar
4. Configure your API key

### 3. Usage Configuration

#### Hint Settings
- **Beginner**: More detailed explanations and basic concepts
- **Intermediate**: Balanced guidance with some technical depth
- **Advanced**: Concise hints focusing on optimization and edge cases

#### Theme Options
- **Dark Electric**: Default theme with blue/purple gradients
- **Light**: Clean, minimal light theme
- **Dark**: Standard dark theme

#### Timer Settings
- **Practice Mode**: 15-45 minute sessions
- **Quick Practice**: 5-15 minute sessions
- **Marathon**: 60+ minute sessions

### 4. Privacy Settings

#### Data Collection
- **Problem Metadata**: Title, difficulty, tags (for context)
- **Progress Data**: Problems solved, time spent, hints used
- **Usage Statistics**: Feature usage, session duration

#### Data Storage
- All data stored locally in your browser
- No personal information collected
- Export/import your progress data
- Clear all data anytime

### 5. Troubleshooting

#### Common Issues

**Extension not loading on LeetCode**
- Ensure you're on a problem page (URL contains `/problems/`)
- Refresh the page after installing
- Check that the extension is enabled

**API key not working**
- Verify your Gemini API key is correct
- Check that you have sufficient API quota
- Try a different model if one fails

**Hints not generating**
- Ensure you're connected to the internet
- Check browser console for error messages
- Try refreshing the page and regenerating hints

**Performance issues**
- Clear extension data and reconfigure
- Try a different AI model (Flash Lite is fastest)
- Check if other extensions are conflicting

### 6. Advanced Configuration

#### Custom Prompts (Advanced Users)
You can modify the AI prompts in `src/constants/prompt.ts` to customize the hint generation behavior.

#### Analytics Export
Export your progress data for external analysis:
1. Open the extension popup
2. Go to Settings tab
3. Click "Export Data"
4. Save the JSON file

#### Multi-Account Support
The extension supports multiple LeetCode accounts by using different browser profiles.

### 7. Development Configuration

#### Environment Variables
Create a `.env` file in the project root:
```env
GEMINI_API_KEY=your_api_key_here
NODE_ENV=development
VITE_APP_NAME=LeetCode Guider
```

#### Build Configuration
```bash
# Development build with hot reload
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

### 8. Support

#### Getting Help
- Check the [GitHub Issues](https://github.com/yourusername/leetcode-guider/issues)
- Join our [Discord Community](https://discord.gg/leetcode-guider)
- Read the [Documentation](https://github.com/yourusername/leetcode-guider/wiki)

#### Reporting Bugs
When reporting issues, please include:
- Chrome version
- Extension version
- Steps to reproduce
- Console error messages
- Screenshots if applicable

---

**Need more help?** Check our [FAQ](https://github.com/yourusername/leetcode-guider/wiki/FAQ) or [contact support](mailto:support@leetcode-guider.com).