import { Octokit } from '@octokit/rest';
import dotenv from 'dotenv';

dotenv.config();

export class GithubManager {
  constructor() {
    this.octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN
    });
    this.owner = process.env.GITHUB_OWNER;
  }

  async deployToGithub({ task, files, round, isNewRepo }) {
    try {
      const repoName = task;

      if (isNewRepo) {
        // Create new repository
        await this.createRepository(repoName);
        
        // Enable GitHub Pages
        await this.enableGithubPages(repoName);
      }

      // Get default branch
      const { data: repo } = await this.octokit.repos.get({
        owner: this.owner,
        repo: repoName
      });
      const defaultBranch = repo.default_branch;

      // Get latest commit SHA
      const { data: ref } = await this.octokit.git.getRef({
        owner: this.owner,
        repo: repoName,
        ref: `heads/${defaultBranch}`
      });
      const latestCommitSha = ref.object.sha;

      // Create tree with new files
      const tree = await this.createTree(repoName, files, latestCommitSha);

      // Create commit
      const commitSha = await this.createCommit(repoName, tree.sha, latestCommitSha, `Round ${round} update`);

      // Update branch reference
      await this.updateBranchRef(repoName, defaultBranch, commitSha);

      return {
        repoUrl: `https://github.com/${this.owner}/${repoName}`,
        commitSha,
        pagesUrl: `https://${this.owner}.github.io/${repoName}/`
      };
    } catch (error) {
      console.error('GitHub deployment error:', error);
      throw new Error('Failed to deploy to GitHub');
    }
  }

  async createRepository(name) {
    await this.octokit.repos.createForAuthenticatedUser({
      name,
      auto_init: true,
      private: false,
      description: 'Auto-generated repository for LLM Code Deployment'
    });
  }

  async enableGithubPages(repo) {
    await this.octokit.repos.createPagesSite({
      owner: this.owner,
      repo,
      source: {
        branch: 'main',
        path: '/'
      }
    });
  }

  async createTree(repo, files, baseTree) {
    const tree = await Promise.all(
      Object.entries(files).map(async ([path, content]) => ({
        path,
        mode: '100644',
        type: 'blob',
        content
      }))
    );

    const { data } = await this.octokit.git.createTree({
      owner: this.owner,
      repo,
      base_tree: baseTree,
      tree
    });

    return data;
  }

  async createCommit(repo, treeSha, parentSha, message) {
    const { data } = await this.octokit.git.createCommit({
      owner: this.owner,
      repo,
      message,
      tree: treeSha,
      parents: [parentSha]
    });

    return data.sha;
  }

  async updateBranchRef(repo, branch, commitSha) {
    await this.octokit.git.updateRef({
      owner: this.owner,
      repo,
      ref: `heads/${branch}`,
      sha: commitSha,
      force: true
    });
  }
}