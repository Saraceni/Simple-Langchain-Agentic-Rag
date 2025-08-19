# Langchain.js Agentic RAG Example

The repo contains a large PDF called `pathfinder_rule_book.pdf`. 
In `index.mts` there's a conversational AI Agent capable of answering questions about the RPG-based game Pathfinder by accessing content from it's rule book.

The agent is defined using Lanchain's `createReactAgent` and it contains a tool for retrieving information via RAG. 

We first check if there is already a local vectores with the embeddings of the pdf locally. If not we will create the embeddings and save them at the vectorstore localy.

All the vectore store logic is present on `rag.mts`.

The objective of this project is to create a conversational AI that is capable of answering questions about the RPG-based game Pathfinder by accessing content from it's rule book.

# Prerequisites
1. Create a Groq API key at [this link](https://console.groq.com/keys).
2. Create an Open AI API key at [this link](https://platform.openai.com)
3. Create .env file with GROQ_API_KEY and OPEN_AI_API_KEY. They will be accessible using `process.env.GROQ_API_KEY` and `process.env.OPEN_AI_API_KEY`.

# Run the repo

```bash
pnpm install
pnpm dev
```

# Installing hnswlib binaries with PNPM

Depending on your node version, OS or architecture you might need to manually install hnswlib binaries if you use PNPM to install your dependencies. 
For example, if you run pnpm dev and when trying to create the vectorstore you get an error like:

```bash
Error: Could not import hnswlib-node. Please install hnswlib-node as a dependency with, e.g. `npm install -S hnswlib-node`.
```

To solve this problem and install the libraries go to your hnswlib-node installation folder

```bash
cd node_modules/.pnpm/hnswlib-node@[version]/node_modules/hnswlib-node
```

and run the rebuild script

```bash
npm run rebuild
```