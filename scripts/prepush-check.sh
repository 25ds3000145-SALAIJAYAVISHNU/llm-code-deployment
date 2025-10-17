#!/bin/sh

# Check for potential secrets in staged files
if git diff --cached --name-only | xargs grep -l "GITHUB_TOKEN\|APP_SECRET\|SECRET_KEY\|PRIVATE_KEY"
then
    echo "Warning: Potential secrets found in staged files!"
    echo "Please remove any sensitive data before pushing."
    exit 1
fi

# Run linting
npm run lint

# Run tests
npm test