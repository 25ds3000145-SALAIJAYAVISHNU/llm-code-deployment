# LLM Code Deployment

An AI-powered system that receives task descriptions, automatically generates web applications, deploys them to GitHub Pages, and reports back to an evaluation server.

## Features

- Receives and verifies JSON task requests
- Generates web applications based on task descriptions
- Automatically creates GitHub repositories
- Deploys to GitHub Pages
- Handles revision requests and updates
- Includes automated testing with Playwright

## Prerequisites

- Node.js 16 or higher
- GitHub account with Personal Access Token
- SQLite (optional, can use JSON storage instead)

## Setup

1. Clone the repository:
```bash
git clone https://github.com/25ds3000145-SALAIJAYAVISHNU/llm-code-deployment.git
cd llm-code-deployment
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```
APP_SECRET=your-app-secret
GITHUB_TOKEN=your-github-token
GITHUB_OWNER=your-github-username
```

## Usage

1. Start the server:
```bash
npm start
```

2. Send a task request (Round 1):
```bash
curl -X POST http://localhost:3000/api-endpoint \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@example.com",
    "secret": "my-secret",
    "task": "captcha-solver-123",
    "round": 1,
    "nonce": "abcd1234",
    "brief": "Create a captcha solver that handles ?url=...",
    "checks": ["Repo has MIT license", "README.md is professional"],
    "evaluation_url": "https://example.com/notify"
  }'
```

3. Send a revision request (Round 2):
```bash
curl -X POST http://localhost:3000/api-endpoint \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@example.com",
    "secret": "my-secret",
    "task": "captcha-solver-123",
    "round": 2,
    "nonce": "efgh5678",
    "brief": "Update the captcha solver to include error handling...",
    "checks": ["Error handling implemented", "UI improved"],
    "evaluation_url": "https://example.com/notify"
  }'
```

## Testing

Run automated tests:
```bash
npm test
```

## Project Structure

- `/server` - Main server code
  - `index.js` - Express server setup
  - `/lib` - Core modules
    - `generator.js` - Code generation logic
    - `github.js` - GitHub API integration
    - `notifier.js` - Evaluation server communication
    - `store.js` - Data storage (SQLite/JSON)
  - `/templates` - Template files for generation
- `/tests` - Playwright tests
- `/scripts` - Utility scripts

## License

MIT