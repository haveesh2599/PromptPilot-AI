# PromptPilot AI

PromptPilot rewrites rough ideas into reusable prompts with Sarvam 105B. The target model selector changes formatting instructions only. It never calls OpenAI, Anthropic or Google. Select English to turn Kannada or Hindi input into an English prompt.

## Run on Windows

Use Node 22.12+ or 24. Open PowerShell in the folder containing package.json.

```powershell
npm.cmd install
Copy-Item .env.example .env.local
notepad .env.local
npm.cmd run dev
```

Only copy the example once. Put SARVAM_API_KEY=your_actual_key in .env.local, save, and restart the dev server after changes. Never prefix this variable with VITE_ or commit the file. The development server handles /api/optimize locally. Open the printed URL. Without credentials, choose Local template for a rule-based English scaffold. This option never sends a request or translates text.

## Test and deploy

Run npm.cmd test and npm.cmd run build. The automated tests use simulated Sarvam responses and never consume credits. For a live check, choose the Kannada example, select English, click Optimise prompt and verify the result preserves the original intent. Try changing the variation and rerunning.

Import the project root into Vercel using the Vite preset. Set SARVAM_API_KEY in the project's environment variables before deployment. Redeploy after changing it. Vercel runs api/optimize.js as a Node function. Deploy the entire project, including api and src. Static hosting of dist alone cannot handle AI requests.

## Demo

1. Choose Portfolio. Look at missing cues under Prompt check.
2. Set Coding and Claude. Optimise and inspect the XML-style sections.
3. Switch to a Kannada example with English output. Copy the result and save a favourite.
4. Open Favourites and restore a previous prompt.

Prompt check looks for four keyword groups, worth 25 points each. It can miss clues, especially across languages. It does not evaluate model accuracy. Saving is optional. The latest 40 saved runs, including favourites, stay in the browser. Delete individual entries from History. Avoid secrets and personal information.

For a public deployment, set request limits at the hosting layer and monitor provider usage. This demo has no user accounts or shared rate limiter.

## Development record

Document actual Nova CLI work in your submission. Record the task, changed files and test results. Keep keys, environment files and private terminal data out of screenshots.
