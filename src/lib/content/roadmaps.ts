/** Short roadmaps for one goal each, for learners who want an order to follow. Everyone else picks a course. */
export interface GoalRoadmap {
    slug: string;
    title: string;
    /** Who it is for. */
    for: string;
    /** What the learner can do at the end. */
    outcome: string;
    /** In order. Each says why the course is here. */
    courses: { slug: string; why: string }[];
}

export const ROADMAPS: GoalRoadmap[] = [
    {
        slug: "numpy",
        title: "Learn NumPy by experimenting",
        for: "You know variables, lists and loops",
        outcome: "Shape, combine and compute with arrays, without looking everything up.",
        courses: [
            { slug: "python-for-ai", why: "A first taste of arrays, and a working setup" },
            { slug: "numpy", why: "Every core idea, one experiment at a time" },
            { slug: "maths-for-ai", why: "What the arrays stand for: vectors, matrices and slopes" },
        ],
    },
    {
        slug: "machine-learning",
        title: "Understand machine learning",
        for: "You can read a little Python",
        outcome: "Train a small network yourself, and explain why it learns.",
        courses: [
            { slug: "numpy", why: "The language the models are written in" },
            { slug: "maths-for-ai", why: "Vectors, slopes and probability" },
            { slug: "machine-learning-basics", why: "Loss, gradient descent and honest testing" },
            { slug: "neural-networks", why: "Layers and backpropagation" },
            { slug: "autograd-from-scratch", why: "Build the engine to be sure you understand it" },
        ],
    },
    {
        slug: "how-llms-work",
        title: "See how language models work",
        for: "You have trained a small model before",
        outcome: "Follow a sentence through a transformer, from tokens to the next word.",
        courses: [
            { slug: "neural-networks", why: "The parts a transformer is made of" },
            { slug: "transformers", why: "Attention, masks and sampling" },
            { slug: "how-llms-are-trained", why: "From web text to a helpful assistant" },
            { slug: "reasoning-and-vision", why: "Models that think first, and models that see" },
        ],
    },
    {
        slug: "answer-from-documents",
        title: "Build an app that answers from your documents",
        for: "You can write a small program",
        outcome: "Ship a search and answer app, and measure whether it is right.",
        courses: [
            { slug: "prompting", why: "Ask clearly and get output you can check" },
            { slug: "rag", why: "Find the right passages, then answer from them" },
            { slug: "search-in-depth", why: "Better and faster search" },
            { slug: "evals-in-practice", why: "Know whether a change helped" },
            { slug: "shipping-ai-services", why: "Put it online" },
        ],
    },
    {
        slug: "build-agents",
        title: "Build agents you can trust",
        for: "You have called a model from code",
        outcome: "Build an agent that uses tools, knows when to stop and resists attacks.",
        courses: [
            { slug: "prompting", why: "Instructions a program can rely on" },
            { slug: "agents", why: "Tools, loops and limits" },
            { slug: "context-and-mcp", why: "What the model sees, and standard tools" },
            { slug: "ai-security", why: "What an attacker can reach" },
            { slug: "agents-at-work", why: "Coding agents and working in teams" },
        ],
    },
];
