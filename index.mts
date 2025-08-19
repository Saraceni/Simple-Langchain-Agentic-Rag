import dotenv from 'dotenv';
dotenv.config();

// Debug: Check if environment variables are loaded
console.log("GROQ_API_KEY loaded:", !!process.env.GROQ_API_KEY);
console.log("OPEN_AI_API_KEY loaded:", !!process.env.OPEN_AI_API_KEY);

import { ChatGroq } from "@langchain/groq"
import { MemorySaver } from "@langchain/langgraph";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import {
    HumanMessage,
} from "@langchain/core/messages";
import readline from "readline";
import { getOrCreateVectorStore } from "./rag.mts";
import { z } from "zod";
import { tool } from "@langchain/core/tools";

const vectorStore = await getOrCreateVectorStore();

const retrieveSchema = z.object({ query: z.string() });

const retrieve = tool(
    async (input: any) => {
        const { query } = input;
        console.log("query", query);
        const retrievedDocs = await vectorStore.similaritySearch(query, 10);
        console.log("retrievedDocs", retrievedDocs.length);
        const serialized = retrievedDocs
            .map(
                (doc) => `Source: ${doc.metadata.source}\nContent: ${doc.pageContent}`
            )
            .join("\n");
        return serialized;
    },
    {
        name: "retrieve",
        description: "Retrieve information about the Pathfinder RPG.",
        schema: retrieveSchema,
    }
);


const agentTools = [retrieve];
const agentModel = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: "llama-3.3-70b-versatile",
    temperature: 0.0,
})
agentModel.bindTools(agentTools);

const agentCheckpointer = new MemorySaver();
const agent = createReactAgent({
    llm: agentModel,
    tools: agentTools,
    checkpointSaver: agentCheckpointer,
    prompt: "You are a helpful assistant that can answer questions about the Pathfinder RPG."
})

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

const run = async () => {

    const askQuestion = () => {
        rl.question("\nAsk your question (or type 'exit' to quit): \n", async (question) => {
            if (question.toLowerCase() === "exit") {
                rl.close();
                process.exit(0);
            }

            const result = await agent.invoke({ messages: [new HumanMessage(question)] }, { configurable: { thread_id: "42" } },);

            const lastMessage = result.messages.at(-1);
            console.log(lastMessage?.content);

            askQuestion();
        });
    };

    askQuestion();
};

run();