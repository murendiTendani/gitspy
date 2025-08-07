# 🔍 Simple Git Viewer

A lightweight, static website that allows you to browse GitHub repositories directly in your browser using the GitHub API.

## ✨ Features

- ** No External Libraries**: Uses GitHub API directly - no complex dependencies
- ** Repository Browsing**: Browse any public GitHub repository
- ** Branch Switching**: View different branches of the repository
- ** File Viewing**: Navigate file trees and view file contents
- ** Responsive Design**: Works on both desktop and mobile devices
- ** Fast & Lightweight**: Direct API calls, runs entirely in the browser

## 🛠️ Technologies Used

- **HTML5**: Semantic markup and structure
- **CSS3**: Modern styling with Grid and Flexbox
- **Vanilla JavaScript**: Pure JS with GitHub API integration
- **GitHub API**: For repository data and file contents

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection to clone repositories

### Installation & Usage

1. **Clone or Download** this repository
2. **Open `index.html`** in your web browser
3. **Enter a repository** in one of these formats:
   - Simple: `username/repository` (e.g., `microsoft/vscode`)
   - GitHub URL: `https://github.com/username/repo.git`
4. **Click "Load Repository"** to start browsing

### Example Repositories to Try

```
microsoft/vscode
facebook/react
https://github.com/murendiTendani/AIProject.git
https://github.com/torvalds/linux.git
```

## 🎯 How It Works

1. **Repository Loading**: Uses GitHub API to fetch repository information
2. **Branch Management**: Lists and switches between available branches  
3. **File Navigation**: Provides a tree view to browse repository structure
4. **Content Display**: Shows file contents directly from GitHub's raw content URLs
5. **Download Support**: Handles binary files with download links

## 🌐 Browser Support

- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+

## 📋 Features Overview

### Current Features
- Repository browsing from GitHub via API
- Branch selection and switching
- File tree navigation with folder/file icons
- Text file content viewing
- Binary file detection with download links
- Breadcrumb navigation
- Responsive mobile-friendly design
- Error handling and loading states

### Potential Enhancements
- Private repository support (with authentication)
- Commit history viewing
- Search functionality within repositories
- Syntax highlighting for code files
- Multiple repository tabs
- Repository starring and bookmarks

## 🤝 Contributing

Contributions are welcome! Here are some ways you can help:

1. **Bug Reports**: Found an issue? Please open an issue with details
2. **Feature Requests**: Have an idea? Let's discuss it in the issues
3. **Code Contributions**: Fork, create a feature branch, and submit a PR
4. **Documentation**: Help improve the README or add code comments

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- [isomorphic-git](https://isomorphic-git.org/) - For making Git operations possible in the browser
- [lightning-fs](https://github.com/isomorphic-git/lightning-fs) - For the virtual file system
- The open source community for inspiration and feedback

---

**Made with ❤️ for developers who want a simple way to browse Git repositories**
