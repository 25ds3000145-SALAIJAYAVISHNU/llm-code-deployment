import express from 'express';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { TaskStore } from './lib/store.js';
import { GithubManager } from './lib/github.js';
import { CodeGenerator } from './lib/generator.js';
import { Notifier } from './lib/notifier.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize app
const app = express();
app.use(express.json());

// Initialize services
const store = new TaskStore();
const github = new GithubManager();
const generator = new CodeGenerator();
const notifier = new Notifier();

// Endpoint to handle task requests
app.post('/api-endpoint', async (req, res) => {
  const { email, secret, task, round, nonce, brief, checks, evaluation_url, attachments } = req.body;

  // Verify secret
  if (secret !== process.env.APP_SECRET) {
    return res.status(401).json({ error: 'Invalid secret' });
  }

  try {
    // Store task details
    await store.saveTask({ email, task, round, nonce, brief });

    // Generate code based on brief
    const generatedFiles = await generator.generateCode(brief, attachments);

    // Create/update GitHub repository
    const { repoUrl, commitSha, pagesUrl } = await github.deployToGithub({
      task,
      files: generatedFiles,
      round,
      isNewRepo: round === 1
    });

    // Notify evaluation server
    await notifier.notifyEvaluation({
      email,
      task,
      round,
      nonce,
      repo_url: repoUrl,
      commit_sha: commitSha,
      pages_url: pagesUrl,
      evaluation_url
    });

    res.json({ ok: true });
  } catch (error) {
    console.error('Error processing task:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});