import fetch from 'node-fetch';

export class Notifier {
  constructor() {
    this.maxRetries = parseInt(process.env.EVALUATION_RETRY_MAX) || 5;
    this.retryDelay = parseInt(process.env.EVALUATION_RETRY_DELAY) || 1000;
  }

  async notifyEvaluation(data) {
    let lastError;
    
    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        const response = await fetch(data.evaluation_url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: data.email,
            task: data.task,
            round: data.round,
            nonce: data.nonce,
            repo_url: data.repo_url,
            commit_sha: data.commit_sha,
            pages_url: data.pages_url
          })
        });

        if (response.ok) {
          return await response.json();
        }

        lastError = new Error(`Server responded with ${response.status}`);
      } catch (error) {
        lastError = error;
      }

      // Exponential backoff
      await new Promise(resolve => 
        setTimeout(resolve, this.retryDelay * Math.pow(2, attempt))
      );
    }

    throw new Error(`Failed to notify evaluation server after ${this.maxRetries} attempts: ${lastError.message}`);
  }
}