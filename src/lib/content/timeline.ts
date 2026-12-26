export interface ModelMilestone {
    name: string;
    year: number;
    maker: string;
    parameters: string;
    context: string;
    note: string;
}

/** Largest version of each release, with sizes and context lengths as published by the makers. */
export const MODEL_TIMELINE: ModelMilestone[] = [
    { name: "BERT Large", year: 2018, maker: "Google", parameters: "340M", context: "512", note: "Bidirectional encoder" },
    { name: "GPT-2", year: 2019, maker: "OpenAI", parameters: "1.5B", context: "1,024", note: "Fluent text generation" },
    { name: "GPT-3", year: 2020, maker: "OpenAI", parameters: "175B", context: "2,048", note: "Few-shot prompting" },
    { name: "LLaMA", year: 2023, maker: "Meta", parameters: "65B", context: "2,048", note: "Strong smaller models" },
    { name: "Llama 2", year: 2023, maker: "Meta", parameters: "70B", context: "4,096", note: "Open weights for commercial use" },
    { name: "Llama 3.1", year: 2024, maker: "Meta", parameters: "405B", context: "128K", note: "Large open-weight model" },
    { name: "DeepSeek-V3", year: 2024, maker: "DeepSeek", parameters: "671B (37B active)", context: "128K", note: "Open-weight mixture of experts" },
    { name: "Qwen3-235B", year: 2025, maker: "Alibaba", parameters: "235B (22B active)", context: "32K", note: "Thinking can be turned on or off" },
    { name: "gpt-oss-120b", year: 2025, maker: "OpenAI", parameters: "117B (5.1B active)", context: "128K", note: "Open-weight reasoning model" },
];
