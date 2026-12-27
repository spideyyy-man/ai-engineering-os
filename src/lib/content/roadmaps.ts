/** Short roadmaps for one goal each, for learners who want an order to follow. Everyone else picks a course. */
export interface GoalRoadmap {
    slug: string;
    title: string;
    /** Who it is for. Completes "A good fit if…". */
    for: string;
    /** What the learner can do at the end. Completes "At the end you can…", as a sentence of its own. */
    outcome: string;
    /** In order. Each says why the course is here. */
    courses: { slug: string; why: string }[];
}

export const ROADMAPS: GoalRoadmap[] = [
    {
        slug: "numpy",
        title: "Learn NumPy by experimenting",
        for: "you know variables, lists and loops",
        outcome: "Shape, combine and compute with arrays, without looking everything up.",
        courses: [
            { slug: "python-for-ai", why: "Set up Python and meet your first arrays" },
            { slug: "numpy", why: "Learn each core idea by running it" },
            { slug: "maths-for-ai", why: "See what arrays stand for: vectors, matrices, slopes" },
        ],
    },
    {
        slug: "machine-learning",
        title: "Understand machine learning",
        for: "you can read a little Python",
        outcome: "Train a small network yourself, and explain why it learns.",
        courses: [
            { slug: "numpy", why: "Work with the arrays that hold data and models" },
            { slug: "maths-for-ai", why: "Get a feel for vectors, slopes and probability" },
            { slug: "machine-learning-basics", why: "Fit a model and test it honestly" },
            { slug: "neural-networks", why: "Stack layers and train them" },
            { slug: "autograd-from-scratch", why: "Build the engine that does the training" },
        ],
    },
    {
        slug: "how-llms-work",
        title: "See how language models work",
        for: "you have trained a small model before",
        outcome: "Follow a sentence through a language model, from tokens to the next word.",
        courses: [
            { slug: "neural-networks", why: "Know the parts a transformer is made of" },
            { slug: "transformers", why: "See how attention picks the next word" },
            { slug: "how-llms-are-trained", why: "Go from web pages to a helpful assistant" },
            { slug: "reasoning-and-vision", why: "Meet models that think first, and models that see" },
        ],
    },
    {
        slug: "answer-from-documents",
        title: "Build an app that answers from your documents",
        for: "you can write a small program",
        outcome: "Put a question and answer app online, and measure how often it is right.",
        courses: [
            { slug: "prompting", why: "Ask clearly and get output you can check" },
            { slug: "rag", why: "Find the right passages and answer from them" },
            { slug: "search-in-depth", why: "Make the search faster and better" },
            { slug: "evals-in-practice", why: "Know whether a change helped" },
            { slug: "shipping-ai-services", why: "Put it online, safely" },
        ],
    },
    {
        slug: "build-agents",
        title: "Build agents you can trust",
        for: "you have called a model from code",
        outcome: "Build an agent that uses tools, knows when to stop and is hard to trick.",
        courses: [
            { slug: "prompting", why: "Write instructions a program can rely on" },
            { slug: "agents", why: "Give a model tools, a loop and limits" },
            { slug: "context-and-mcp", why: "Choose what the model sees and connect tools" },
            { slug: "ai-security", why: "Limit what an attacker can do" },
            { slug: "agents-at-work", why: "Use coding agents, and several at once" },
        ],
    },
    {
        slug: "run-your-own-models",
        title: "Tune and run your own models",
        for: "you have used a model through an API and can read Python",
        outcome: "Adapt an open model to your task, and serve it at a cost you can predict.",
        courses: [
            { slug: "transformers", why: "Know what is inside the model you will run" },
            { slug: "fine-tuning", why: "Teach it your task with LoRA" },
            { slug: "running-models", why: "Fit it in memory and make it fast" },
            { slug: "llm-production", why: "Watch its quality and its cost" },
        ],
    },
];
