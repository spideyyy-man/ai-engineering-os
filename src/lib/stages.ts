/** The subjects of the catalogue, with their courses in a good order to take them. Each subject has its own colour. */
export const STAGES = {
    Foundations: ["python-for-ai", "numpy", "maths-for-ai", "machine-learning-basics"],
    "Deep learning": ["neural-networks", "autograd-from-scratch", "transformers", "how-llms-are-trained", "image-generation"],
    "LLM applications": ["prompting", "rag", "search-in-depth", "reasoning-and-vision", "fine-tuning"],
    Production: ["llm-production", "shipping-ai-services", "evals-in-practice", "running-models"],
    Agents: ["agents", "context-and-mcp", "agents-at-work", "ai-security", "voice-ai"],
};

/** The value for data-stage, which sets the colour of bg-stage, border-stage and text-stage inside (globals.css). */
export const stageId = (stage: string) => stage.toLowerCase().replaceAll(" ", "-");

export const stageOfCourse = (slug: string) => Object.entries(STAGES).find(([, courses]) => courses.includes(slug))?.[0] ?? "Foundations";
