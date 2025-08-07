// Professional Git Viewer using GitHub API
class GitSpy {
    constructor() {
        this.currentRepo = '';
        this.currentBranch = 'main';
        this.currentPath = '';
        this.repoData = null;
        this.init();
    }

    init() {
        // DOM elements
        this.loadBtn = document.getElementById('loadBtn');
        this.repoUrl = document.getElementById('repoUrl');
        this.status = document.getElementById('status');
        this.repoInfoSection = document.getElementById('repoInfoSection');
        this.branchSection = document.getElementById('branchSection');
        this.branchSelect = document.getElementById('branchSelect');
        this.fileTree = document.getElementById('fileTree');
        this.fileContent = document.getElementById('fileContent');
        this.breadcrumb = document.getElementById('breadcrumb');
        this.repoStatus = document.getElementById('repoStatus');

        // Event listeners
        this.loadBtn.addEventListener('click', () => this.loadRepository());
        this.repoUrl.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.loadRepository();
            }
        });
        this.branchSelect.addEventListener('change', (e) => {
            this.currentBranch = e.target.value;
            this.loadFileTree();
        });

        // Example button handlers
        document.querySelectorAll('.example-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const repo = e.target.closest('.example-btn').getAttribute('data-repo');
                
                // Visual feedback
                e.target.closest('.example-btn').style.transform = 'scale(0.95)';
                setTimeout(() => {
                    e.target.closest('.example-btn').style.transform = '';
                }, 150);
                
                // Set the input and load
                this.repoUrl.value = repo;
                this.repoUrl.focus();
                
                // Add a small delay for visual feedback
                setTimeout(() => {
                    this.loadRepository();
                }, 200);
            });
        });

        console.log('GitSpy initialized successfully');
    }

    showStatus(message, type = 'loading') {
        this.status.className = `alert ${type}`;
        this.status.textContent = message;
        this.status.style.display = 'flex';
    }

    hideStatus() {
        this.status.style.display = 'none';
    }

    updateRepoStatus(message) {
        this.repoStatus.textContent = message;
    }

    async loadRepository() {
        const repoInput = this.repoUrl.value.trim();
        if (!repoInput) {
            this.showStatus('Please enter a repository (e.g., username/repo or GitHub URL)', 'error');
            return;
        }

        // Parse repo input - handle both formats
        let owner, repo;
        
        if (repoInput.startsWith('https://github.com/')) {
            // Handle GitHub URL format: https://github.com/username/repo.git or https://github.com/username/repo
            const urlMatch = repoInput.match(/https:\/\/github\.com\/([^\/]+)\/([^\/]+?)(?:\.git)?(?:\/)?$/);
            if (urlMatch) {
                owner = urlMatch[1];
                repo = urlMatch[2];
            } else {
                this.showStatus('Invalid GitHub URL format', 'error');
                return;
            }
        } else if (repoInput.includes('/')) {
            // Handle simple format: username/repository
            const parts = repoInput.split('/');
            if (parts.length === 2) {
                owner = parts[0];
                repo = parts[1];
            } else {
                this.showStatus('Please use format: username/repository or https://github.com/username/repo.git', 'error');
                return;
            }
        } else {
            this.showStatus('Please use format: username/repository or https://github.com/username/repo.git', 'error');
            return;
        }

        this.currentRepo = `${owner}/${repo}`;
        this.loadBtn.disabled = true;
        this.showStatus('Loading repository...', 'loading');
        this.updateRepoStatus(`Loading ${this.currentRepo}...`);

        try {
            // Get repository info
            const repoResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
            if (!repoResponse.ok) {
                throw new Error(`Repository not found: ${this.currentRepo}`);
            }
            
            this.repoData = await repoResponse.json();
            this.currentBranch = this.repoData.default_branch || 'main';

            // Update repository info display
            this.displayRepositoryInfo();
            
            // Load branches
            await this.loadBranches(owner, repo);
            
            // Load file tree
            await this.loadFileTree();
            
            this.showStatus('Repository loaded successfully!', 'success');
            this.updateRepoStatus(`${this.currentRepo} (${this.currentBranch})`);
            
            setTimeout(() => this.hideStatus(), 3000);
            
        } catch (error) {
            console.error('Load error:', error);
            this.showStatus(`Error: ${error.message}`, 'error');
            this.updateRepoStatus('No repository loaded');
        } finally {
            this.loadBtn.disabled = false;
        }
    }

    displayRepositoryInfo() {
        const formatNumber = (num) => {
            if (num >= 1000) {
                return (num / 1000).toFixed(1) + 'k';
            }
            return num.toString();
        };

        this.repoInfoSection.innerHTML = `
            <div class="repo-details">
                <div class="repo-header">
                    <h4 class="repo-name">${this.repoData.name}</h4>
                    <span class="repo-visibility ${this.repoData.private ? 'private' : 'public'}">${this.repoData.private ? 'Private' : 'Public'}</span>
                </div>
                <p class="repo-description">${this.repoData.description || 'No description available'}</p>
                <div class="repo-stats">
                    <div class="stat-item">
                        <span class="stat-icon">⭐</span>
                        <span class="stat-value">${formatNumber(this.repoData.stargazers_count)}</span>
                        <span class="stat-label">Stars</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-icon">🍴</span>
                        <span class="stat-value">${formatNumber(this.repoData.forks_count)}</span>
                        <span class="stat-label">Forks</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-icon"><i class="fas fa-folder"></i></span>
                        <span class="stat-value">${Math.round(this.repoData.size / 1024) || '<1'}</span>
                        <span class="stat-label">MB</span>
                    </div>
                </div>
                <div class="repo-meta">
                    <div class="meta-item">
                        <span class="meta-label">Language:</span>
                        <span class="meta-value">${this.repoData.language || 'N/A'}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Updated:</span>
                        <span class="meta-value">${new Date(this.repoData.updated_at).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>
        `;
        
        // Show branch section
        this.branchSection.style.display = 'block';
    }

    async loadBranches(owner, repo) {
        try {
            const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/branches`);
            if (!response.ok) throw new Error('Failed to load branches');
            
            const branches = await response.json();
            
            this.branchSelect.innerHTML = '';
            branches.forEach(branch => {
                const option = document.createElement('option');
                option.value = branch.name;
                option.textContent = branch.name;
                if (branch.name === this.currentBranch) {
                    option.selected = true;
                }
                this.branchSelect.appendChild(option);
            });
            
        } catch (error) {
            console.error('❌ Error loading branches:', error);
            // Fallback to default branch
            this.branchSelect.innerHTML = `<option value="${this.currentBranch}">${this.currentBranch}</option>`;
        }
    }

    async loadFileTree(path = '') {
        try {
            const [owner, repo] = this.currentRepo.split('/');
            const apiPath = path ? `/${path}` : '';
            const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents${apiPath}?ref=${this.currentBranch}`);
            
            if (!response.ok) {
                throw new Error('Failed to load directory contents');
            }
            
            const contents = await response.json();
            
            // Clear file tree
            this.fileTree.innerHTML = '';
            
            // Add back navigation if not at root
            if (path) {
                const backItem = document.createElement('div');
                backItem.className = 'file-item folder';
                backItem.textContent = '.. (back)';
                backItem.onclick = () => {
                    const parentPath = path.split('/').slice(0, -1).join('/');
                    this.currentPath = parentPath;
                    this.loadFileTree(parentPath);
                    this.updateBreadcrumb(parentPath);
                };
                this.fileTree.appendChild(backItem);
            }

            // Sort: directories first, then files
            const sortedContents = contents.sort((a, b) => {
                if (a.type === 'dir' && b.type === 'file') return -1;
                if (a.type === 'file' && b.type === 'dir') return 1;
                return a.name.localeCompare(b.name);
            });

            // Create file/folder items
            sortedContents.forEach(item => {
                const fileItem = document.createElement('div');
                fileItem.className = `file-item ${item.type === 'dir' ? 'folder' : 'file'}`;
                fileItem.textContent = item.name;
                
                fileItem.onclick = () => {
                    if (item.type === 'dir') {
                        const newPath = path ? `${path}/${item.name}` : item.name;
                        this.currentPath = newPath;
                        this.loadFileTree(newPath);
                        this.updateBreadcrumb(newPath);
                    } else {
                        this.loadFileContent(item);
                        // Update selection
                        document.querySelectorAll('.file-item').forEach(el => {
                            el.classList.remove('selected');
                        });
                        fileItem.classList.add('selected');
                    }
                };
                
                this.fileTree.appendChild(fileItem);
            });

            this.updateBreadcrumb(path);
            
        } catch (error) {
            console.error('❌ Error loading file tree:', error);
            this.fileTree.innerHTML = '<div style="color: #999; padding: 10px;">Error loading files</div>';
        }
    }

    async loadFileContent(fileItem) {
        try {
            this.fileContent.innerHTML = '<div class="loading-spinner"></div> Loading file...';
            
            // Check if file is too large
            if (fileItem.size > 1024 * 1024) { // 1MB limit
                this.fileContent.innerHTML = `
                    <div class="binary-file">
                        <h3>📄 Large File</h3>
                        <p>File: <strong>${fileItem.name}</strong></p>
                        <p>Size: <strong>${this.formatFileSize(fileItem.size)}</strong></p>
                        <p>File is too large to display.</p>
                        <a href="${fileItem.download_url}" target="_blank" class="download-link">Download File</a>
                    </div>
                `;
                return;
            }

            // Fetch file content
            const response = await fetch(fileItem.download_url);
            if (!response.ok) throw new Error('Failed to load file content');
            
            const content = await response.text();
            
            // Check if file is binary
            if (this.isBinaryContent(content)) {
                this.fileContent.innerHTML = `
                    <div class="binary-file">
                        <h3>📁 Binary File</h3>
                        <p>File: <strong>${fileItem.name}</strong></p>
                        <p>Size: <strong>${this.formatFileSize(fileItem.size)}</strong></p>
                        <p>This file cannot be displayed as text.</p>
                        <a href="${fileItem.download_url}" target="_blank" class="download-link">Download File</a>
                    </div>
                `;
                return;
            }

            // Display text content
            const pre = document.createElement('pre');
            pre.textContent = content;
            
            this.fileContent.innerHTML = `
                <div style="margin-bottom: 15px; color: #666; font-size: 14px;">
                    📄 <strong>${fileItem.name}</strong> (${this.formatFileSize(fileItem.size)})
                </div>
            `;
            this.fileContent.appendChild(pre);
            
        } catch (error) {
            console.error('❌ Error loading file content:', error);
            this.fileContent.innerHTML = `
                <div style="color: #c62828; padding: 20px;">
                    <h3>❌ Error Loading File</h3>
                    <p>Could not load content for: <strong>${fileItem.name}</strong></p>
                    <p>Error: ${error.message}</p>
                </div>
            `;
        }
    }

    updateBreadcrumb(path) {
        if (!path) {
            this.breadcrumb.innerHTML = '<span class="breadcrumb-item">📁 Root</span>';
            return;
        }

        const parts = path.split('/');
        const breadcrumbItems = ['📁 Root'];
        
        parts.forEach((part, index) => {
            const partPath = parts.slice(0, index + 1).join('/');
            breadcrumbItems.push(`<span class="breadcrumb-item" onclick="gitViewer.navigateToPath('${partPath}')">${part}</span>`);
        });
        
        this.breadcrumb.innerHTML = breadcrumbItems.join('');
    }

    navigateToPath(path) {
        this.currentPath = path;
        this.loadFileTree(path);
        this.updateBreadcrumb(path);
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    isBinaryContent(content) {
        // Simple binary detection
        return content.includes('\0') || /[\x00-\x08\x0E-\x1F\x7F]/.test(content);
    }
}

// Initialize the app
let gitSpy;
document.addEventListener('DOMContentLoaded', () => {
    gitSpy = new GitSpy();
});
