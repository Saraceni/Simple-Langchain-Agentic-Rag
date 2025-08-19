import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { OpenAIEmbeddings } from "@langchain/openai";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import path from "path";
import { HNSWLib } from "@langchain/community/vectorstores/hnswlib";

// Load the PDF file
export const loadPDF = async (filePath: string) => {
    const loader = new PDFLoader(filePath);
    const docs = await loader.load();
    return docs;
};

// Split the PDF into chunks
export const splitDocs = async (docs: any[]) => {
    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000, // Reduced from 1000 to stay under token limit
        chunkOverlap: 200, // Reduced overlap proportionally
    });

    return await splitter.splitDocuments(docs);
};

// Get or create the vector store
export async function getOrCreateVectorStore() {
    const directory = "vectorstore";
    const embeddings = new OpenAIEmbeddings({ apiKey: process.env.OPEN_AI_API_KEY });

    try {

        // Try to load existing vector store
        const existingStore = await HNSWLib.load(
            directory,
            embeddings
        );

        console.log("✅ Vector store already exists, loaded from disk");
        return existingStore;

    } catch (error) {

        // Vector store doesn't exist, create it
        console.log("🆕 Creating new vector store...");

        const filePath = path.resolve("pathfinder_rule_book.pdf");
        const documents = await loadPDF(filePath);

        const splitDocuments = await splitDocs(documents);
        const vectorStore = await HNSWLib.fromDocuments(splitDocuments, embeddings);

        await vectorStore.save(directory);

        console.log("✅ New vector store created and saved locally");
        return vectorStore;
    }

}