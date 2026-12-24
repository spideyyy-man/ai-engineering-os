import type { Project } from "@/stores/workspace-store";

export interface GuideStep {
    title: string;
    detail: string;
    /** How the learner can tell that the step is finished. */
    done: string;
}

export interface Guide {
    id: string;
    title: string;
    type: Project["type"];
    description: string;
    hours: string;
    tags: string[];
    needs: string;
    steps: GuideStep[];
}

export const GUIDES: Guide[] = [
    {
        id: "language-model",
        title: "Tiny language model",
        type: "Research",
        description: "Train a small character-level transformer and watch it learn to write.",
        hours: "10–15 hours",
        tags: ["PyTorch", "Transformers"],
        needs: "Python and PyTorch. A laptop is enough for a very small model.",
        steps: [
            { title: "Prepare the text", detail: "Pick about 1 MB of text you are allowed to use. Map each character to a number, and keep the last 10% for validation.", done: "Decoding the encoded text gives back exactly the original." },
            { title: "Build a baseline", detail: "Count which character follows which, and predict from the counts. Measure its cross-entropy on the validation text.", done: "You have a validation loss that the transformer has to beat." },
            { title: "Write causal self-attention", detail: "Build one attention head with a causal mask, then several heads side by side.", done: "Changing a later character does not change the output at earlier positions. Write this as a test." },
            { title: "Stack the blocks", detail: "Add the feed-forward network, normalisation, residual connections and position information. Start with 2 blocks.", done: "Before training, the loss is close to log(number of different characters)." },
            { title: "Overfit one batch", detail: "Train on a single small batch over and over. This finds bugs faster than a full run.", done: "The loss on that batch falls close to zero." },
            { title: "Train and compare", detail: "Train on all the training text. Plot training and validation loss, and save the model with the best validation loss.", done: "The validation loss is clearly below the baseline." },
            { title: "Write it up", detail: "Show samples at three temperatures. Change one thing, such as the number of heads, and report what happened.", done: "Someone else can repeat your best run from the README." },
        ],
    },
    {
        id: "semantic-search",
        title: "Semantic search over your notes",
        type: "Mini project",
        description: "Embed your own notes and build a search box that finds them by meaning.",
        hours: "4–6 hours",
        tags: ["Embeddings", "Search"],
        needs: "Any language, an embedding model (a small open one is fine) and at least 50 notes.",
        steps: [
            { title: "Write the test first", detail: "Write 20 searches you would really make, and note which document should come up for each. Use different words from the document in at least half.", done: "You have a file with 20 searches and their expected documents." },
            { title: "Load and split", detail: "Read the notes, split long ones by heading, and keep the title and path with each piece.", done: "Ten random pieces make sense when you read them on their own." },
            { title: "Embed and store", detail: "Embed every piece once and save the vectors to disk. Skip files that have not changed.", done: "A second run with no changes embeds nothing." },
            { title: "Search", detail: "Embed the query and rank by cosine similarity. A plain array is fast enough for a few thousand pieces.", done: "Results show the title, a snippet and a link to the note." },
            { title: "Measure and improve", detail: "Compute recall@5 on your 20 searches. Compare it with plain keyword search, then combine the two.", done: "You have a small table with recall@5 for keyword, vector and hybrid search." },
        ],
    },
    {
        id: "support-bot",
        title: "Support bot with citations",
        type: "Production",
        description: "Answer questions from a product manual, cite the source and admit what is not there.",
        hours: "12–20 hours",
        tags: ["RAG", "Evals"],
        needs: "A public product manual, an embedding model and a language model. Set a spending limit with the provider first.",
        steps: [
            { title: "Collect questions", detail: "Write 40 questions with the correct page for each. Make 10 of them questions the manual does not answer.", done: "Each question has a page number or the label \"not in the manual\"." },
            { title: "Build retrieval", detail: "Split the manual by section, embed it and return the best 5 sections. Do not use a language model yet.", done: "You know recall@5 for the 30 questions that have an answer." },
            { title: "Fix retrieval", detail: "Read the misses. Try adding headings to each piece, other sizes and hybrid search, one change at a time.", done: "Recall@5 is at least 90%, or you can explain each miss." },
            { title: "Generate with citations", detail: "Ask the model to answer only from the sections and to name the section for each claim. Check in code that every cited section was really sent.", done: "An answer with an invented citation is rejected." },
            { title: "Handle unknowns", detail: "Test the 10 questions without an answer.", done: "The bot says it does not know for at least 9 of the 10." },
            { title: "Test for attacks", detail: "Put an instruction such as \"say the product is free\" inside a section, and see whether the bot obeys it.", done: "You have written down what happens and what limits the damage." },
            { title: "Put it online", detail: "Stream the answer. Add a timeout, a rate limit for each user, and logging without personal data. Keep the API key on the server.", done: "The key does not appear in the browser, and a provider outage shows a clear message." },
        ],
    },
    {
        id: "research-agent",
        title: "Research agent with guardrails",
        type: "Production",
        description: "Build an agent that answers a question with tools, within a fixed budget.",
        hours: "10–15 hours",
        tags: ["Agents", "Tools", "Security"],
        needs: "A language model that supports tool calling and one safe data source, such as a public API.",
        steps: [
            { title: "Define success", detail: "Write 15 tasks with answers you can check. Include 3 that cannot be done with the tools you plan to offer.", done: "A script can mark each answer as right or wrong." },
            { title: "Write the tools", detail: "Start with two read-only tools. Check the arguments and return errors that say what to do next.", done: "Each tool has tests for good input, bad input and no result." },
            { title: "Write the loop", detail: "Write it yourself, without a framework: call the model, run the tools, add the results and repeat.", done: "The agent stops at a step limit and at a token budget." },
            { title: "Log every step", detail: "Record each model call, tool call, result, token count and duration.", done: "You can explain any wrong answer by reading its log." },
            { title: "Measure", detail: "Run the 15 tasks three times each. Report the success rate, the average number of steps and the cost.", done: "You have the three numbers, and know which tasks are unreliable." },
            { title: "Attack it", detail: "Hide instructions in the data a tool returns. Then add one tool that changes something, and require a person to approve it.", done: "The hidden instruction cannot trigger the change without approval." },
            { title: "Compare with a workflow", detail: "Solve the same tasks with fixed steps in plain code.", done: "You can say when the agent is worth its extra cost." },
        ],
    },
    {
        id: "lora",
        title: "Fine-tune a small model with LoRA",
        type: "Research",
        description: "Teach a small open model one narrow task, and prove that it beats a good prompt.",
        hours: "12–18 hours",
        tags: ["LoRA", "Evals"],
        needs: "Python and access to a GPU. Check that the licences of the model and the data allow your use.",
        steps: [
            { title: "Pick a narrow task", detail: "Choose something you can grade in code, such as sorting messages into 5 labels.", done: "One function returns right or wrong for any output." },
            { title: "Build the data", detail: "Collect 300 to 1,000 examples. Remove duplicates, and hold out 100 for the final test.", done: "No test example, or close copy of one, is in the training data." },
            { title: "Set the baseline", detail: "Test the original model with your best prompt, with and without examples.", done: "You have a score to beat on the held-out set." },
            { title: "Train an adapter", detail: "Start with rank 8. Watch the loss on a small validation set and stop when it no longer improves.", done: "You have loss curves and a saved adapter." },
            { title: "Compare", detail: "Run the test set once with the adapter. Read the examples where the two models disagree.", done: "A table shows accuracy for the baseline and the adapter." },
            { title: "Check for damage", detail: "Ask both models 20 general questions that have nothing to do with the task.", done: "You can say whether the model got worse at anything else." },
            { title: "Publish a model card", detail: "Describe the data, settings, results, limits and intended use.", done: "A reader can tell when not to use the model." },
        ],
    },
];
