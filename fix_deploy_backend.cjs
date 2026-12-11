const fs = require("fs");
const path = require("path");
const filePath = path.join(__dirname, ".github", "workflows", "deploy-backend.yml");
let content = fs.readFileSync(filePath, "utf8");

content = `name: Deploy Backend to Render

on:
  push:
    branches: [main]
    paths:
      - "backend/**"
  workflow_dispatch:

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Deploy to Render
        run: |
          curl -X POST "https://api.render.com/v1/services/${{ secrets.RENDER_SERVICE_ID }}/deploys" \\
            -H "Authorization: Bearer ${{ secrets.RENDER_API_KEY }}" \\
            -H "Content-Type: application/json" \\
            -d '"'"'{"clearCache": "do_not_clear"}"'"'`;

fs.writeFileSync(filePath, content);
console.log("Fixed deploy-backend.yml");