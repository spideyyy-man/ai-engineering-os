export interface Reference {
    kind: "video" | "read";
    title: string;
    by: string;
    url: string;
    note: string;
}

/** Where to learn more, by lesson title. Links were checked in December 2026. */
export const REFERENCES: Record<string, Reference[]> = {
    "Arrays and shapes": [
        { kind: "video", title: "Python NumPy Tutorial for Beginners", by: "freeCodeCamp.org", url: "https://www.youtube.com/watch?v=QUT1VHiLmmI&t=668s", note: "From 11:08: creating arrays, shapes and data types. Reshaping starts at 43:57." },
        { kind: "read", title: "NumPy: the absolute basics for beginners", by: "NumPy documentation", url: "https://numpy.org/doc/stable/user/absolute_beginners.html", note: "The official introduction, with diagrams." },
    ],
    "Vectorisation and broadcasting": [
        { kind: "video", title: "Python NumPy Tutorial for Beginners", by: "freeCodeCamp.org", url: "https://www.youtube.com/watch?v=QUT1VHiLmmI&t=95s", note: "From 1:35: why NumPy is faster than lists." },
        { kind: "read", title: "Broadcasting", by: "NumPy documentation", url: "https://numpy.org/doc/stable/user/basics.broadcasting.html", note: "The exact rules, with a picture for each case." },
    ],
    "Generators for large data": [
        { kind: "video", title: "Python Tutorial: Generators", by: "Corey Schafer", url: "https://www.youtube.com/watch?v=bD05uGo_sVI", note: "What a generator is, and why it saves memory." },
        { kind: "read", title: "Functional programming guide", by: "Python documentation", url: "https://docs.python.org/3/howto/functional.html", note: "Iterators, generators and the itertools module." },
    ],
    "Vectors and matrices": [
        { kind: "video", title: "Linear transformations and matrices", by: "3Blue1Brown", url: "https://www.youtube.com/watch?v=kYB8IZa5AuE", note: "What a matrix does to space, as an animation." },
        { kind: "read", title: "A Programmer's Intuition for Matrix Multiplication", by: "BetterExplained", url: "https://betterexplained.com/articles/matrix-multiplication/", note: "Three ways to think about it." },
        { kind: "read", title: "Mathematics for Machine Learning", by: "Deisenroth, Faisal and Ong", url: "https://mml-book.github.io/", note: "A free textbook, if you want the full theory." },
    ],
    "Derivatives and the chain rule": [
        { kind: "video", title: "The paradox of the derivative", by: "3Blue1Brown", url: "https://www.youtube.com/watch?v=9vKqVkMQHKk", note: "What a rate of change at one moment means." },
        { kind: "video", title: "Visualizing the chain rule and product rule", by: "3Blue1Brown", url: "https://www.youtube.com/watch?v=YG15m2VwSjA&t=521s", note: "From 8:41: the chain rule." },
        { kind: "read", title: "Mathematics for Machine Learning", by: "Deisenroth, Faisal and Ong", url: "https://mml-book.github.io/", note: "A free textbook, with a chapter on vector calculus." },
    ],
    "Probability and logarithms": [
        { kind: "video", title: "Bayes theorem, the geometry of changing beliefs", by: "3Blue1Brown", url: "https://www.youtube.com/watch?v=HZGCoVF3YvM", note: "The filter example, as a picture." },
        { kind: "video", title: "A Short Introduction to Entropy, Cross-Entropy and KL-Divergence", by: "Aurélien Géron", url: "https://www.youtube.com/watch?v=ErfnhcEV1O8", note: "From probabilities to the loss. The description corrects two slips." },
        { kind: "read", title: "Mathematics for Machine Learning", by: "Deisenroth, Faisal and Ong", url: "https://mml-book.github.io/", note: "A free textbook, with a chapter on probability." },
    ],
    "Loss functions": [
        { kind: "video", title: "Neural Networks Part 6: Cross Entropy", by: "StatQuest", url: "https://www.youtube.com/watch?v=6ArSys5qHAU&t=341s", note: "From 5:41: why cross-entropy and not squared error." },
        { kind: "read", title: "CrossEntropyLoss", by: "PyTorch documentation", url: "https://docs.pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html", note: "What the loss expects as input, and its options." },
    ],
    "Gradient descent": [
        { kind: "video", title: "Gradient descent, how neural networks learn", by: "3Blue1Brown", url: "https://www.youtube.com/watch?v=IHZwWFHWa-w&t=415s", note: "From 6:55: gradient descent, shown visually." },
        { kind: "read", title: "Linear regression: Gradient descent", by: "Google Machine Learning Crash Course", url: "https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent", note: "A worked example, step by step." },
    ],
    "Overfitting and data splits": [
        { kind: "video", title: "Bias and Variance", by: "StatQuest", url: "https://www.youtube.com/watch?v=EuBBz3bI-aA", note: "A 6-minute picture of overfitting. The description corrects what the video says about variance at 4:06." },
        { kind: "read", title: "Overfitting", by: "Google Machine Learning Crash Course", url: "https://developers.google.com/machine-learning/crash-course/overfitting/overfitting", note: "How to spot it, and what causes it." },
    ],
    "Layers and activations": [
        { kind: "video", title: "But what is a neural network?", by: "3Blue1Brown", url: "https://www.youtube.com/watch?v=aircAruvnKk", note: "The whole video is worth it. Counting weights and biases starts at 11:34." },
        { kind: "read", title: "Neural networks, part 1", by: "Stanford CS231n", url: "https://cs231n.github.io/neural-networks-1/", note: "Layers, activation functions and how to size a network." },
    ],
    "Backpropagation": [
        { kind: "video", title: "Building micrograd", by: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=VMj-3S1tku0&t=1930s", note: "From 32:10: backpropagation by hand. At 1:22:28: the bug of a value used in two places." },
        { kind: "read", title: "Backpropagation, intuitions", by: "Stanford CS231n", url: "https://cs231n.github.io/optimization-2/", note: "The chain rule on small computation graphs." },
    ],
    "Keeping training stable": [
        { kind: "video", title: "Building makemore Part 3: Activations & Gradients, BatchNorm", by: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=P6sfmUTpUmc&t=259s", note: "From 4:19: fixing the starting loss, saturated units and the scale of the weights." },
        { kind: "read", title: "Deep Residual Learning for Image Recognition", by: "He et al., 2015", url: "https://arxiv.org/abs/1512.03385", note: "The paper that introduced residual networks." },
    ],
    "Expressions as graphs": [
        { kind: "video", title: "Building micrograd", by: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=VMj-3S1tku0&t=300s", note: "From 5:00: networks as expressions, and why he works with single numbers." },
        { kind: "read", title: "Automatic differentiation in machine learning: a survey", by: "Baydin et al., 2015", url: "https://arxiv.org/abs/1502.05767", note: "What automatic differentiation is, and how it differs from symbolic methods." },
    ],
    "The backward pass": [
        { kind: "video", title: "Building micrograd", by: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=VMj-3S1tku0&t=4948s", note: "From 1:22:28: the bug of a value used in two places, and the fix." },
        { kind: "read", title: "Autograd mechanics", by: "PyTorch documentation", url: "https://docs.pytorch.org/docs/stable/notes/autograd.html", note: "How PyTorch records operations and runs them backward." },
    ],
    "From a neuron to a training loop": [
        { kind: "video", title: "Building micrograd", by: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=VMj-3S1tku0&t=6660s", note: "From 1:51:00: the loss, the parameters and the training loop. The zero-grad bug is at 2:10:28." },
        { kind: "read", title: "micrograd", by: "Andrej Karpathy", url: "https://github.com/karpathy/micrograd", note: "The finished engine, short enough to read in one sitting." },
    ],
    "Tokenization": [
        { kind: "video", title: "Let's build the GPT Tokenizer", by: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=zduSFxRajkE&t=1430s", note: "From 23:50: byte-pair encoding, then written in code." },
        { kind: "read", title: "Byte-Pair Encoding tokenization", by: "Hugging Face LLM Course", url: "https://huggingface.co/learn/llm-course/chapter6/5", note: "The training algorithm in Python." },
    ],
    "Self-attention": [
        { kind: "video", title: "Attention in transformers, step-by-step", by: "3Blue1Brown", url: "https://www.youtube.com/watch?v=eMlx5fFNoYc", note: "Queries, keys and values as pictures. Masking starts at 11:08." },
        { kind: "read", title: "The Illustrated Transformer", by: "Jay Alammar", url: "https://jalammar.github.io/illustrated-transformer/", note: "Follow the vectors through every step." },
    ],
    "The transformer block": [
        { kind: "video", title: "Let's build GPT: from scratch, in code", by: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=kCc8FmEb1nY&t=5065s", note: "From 1:24:25: feed-forward layers, residual connections and layer norm." },
        { kind: "read", title: "Attention Is All You Need", by: "Vaswani et al., 2017", url: "https://arxiv.org/abs/1706.03762", note: "The original transformer paper." },
    ],
    "Generating text": [
        { kind: "video", title: "Transformers, the tech behind LLMs", by: "3Blue1Brown", url: "https://www.youtube.com/watch?v=wjZofJX0v4M&t=1342s", note: "From 22:22: softmax with temperature." },
        { kind: "read", title: "How to generate text", by: "Hugging Face", url: "https://huggingface.co/blog/how-to-generate", note: "Greedy search, beam search, top-k and top-p compared." },
        { kind: "read", title: "The Curious Case of Neural Text Degeneration", by: "Holtzman et al., 2019", url: "https://arxiv.org/abs/1904.09751", note: "The paper behind top-p sampling." },
    ],
    "When tokens cause trouble": [
        { kind: "video", title: "Let's build the GPT Tokenizer", by: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=zduSFxRajkE&t=6710s", note: "From 1:51:50: spelling, arithmetic, trailing spaces and glitch tokens, one by one." },
        { kind: "read", title: "Tokenization counts", by: "Singh and Strouse, 2024", url: "https://arxiv.org/abs/2402.14903", note: "How the direction of digit groups changes arithmetic." },
        { kind: "read", title: "Fishing for Magikarp", by: "Land and Bartolo, 2024", url: "https://arxiv.org/abs/2405.05417", note: "Finding tokens that a model never learned." },
    ],
    "Pretraining on the web": [
        { kind: "video", title: "Deep Dive into LLMs like ChatGPT", by: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=7xTGNNLPyMI&t=60s", note: "From 1:00: collecting and cleaning web text. Training starts at 15:05." },
        { kind: "read", title: "FineWeb: decanting the web for the finest text data at scale", by: "Hugging Face", url: "https://huggingface.co/spaces/HuggingFaceFW/blogpost-fineweb-v1", note: "Every filtering step, with experiments that show what it changed." },
        { kind: "read", title: "The FineWeb Datasets", by: "Penedo et al., 2024", url: "https://arxiv.org/abs/2406.17557", note: "The paper about the dataset." },
    ],
    "From base model to assistant": [
        { kind: "video", title: "Deep Dive into LLMs like ChatGPT", by: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=7xTGNNLPyMI&t=3629s", note: "From 1:00:29: conversations as training data, and how they become tokens." },
        { kind: "read", title: "Chat templates", by: "Hugging Face", url: "https://huggingface.co/docs/transformers/chat_templating", note: "How to apply the right template in code." },
        { kind: "read", title: "LIMA: Less Is More for Alignment", by: "Zhou et al., 2023", url: "https://arxiv.org/abs/2305.11206", note: "What 1,000 good examples can do." },
    ],
    "Learning from rewards": [
        { kind: "video", title: "Deep Dive into LLMs like ChatGPT", by: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=7xTGNNLPyMI&t=7896s", note: "From 2:11:36: practice problems for models. Human feedback starts at 2:48." },
        { kind: "read", title: "Illustrating Reinforcement Learning from Human Feedback", by: "Hugging Face", url: "https://huggingface.co/blog/rlhf", note: "The three steps as diagrams." },
        { kind: "read", title: "Training language models to follow instructions with human feedback", by: "Ouyang et al., 2022", url: "https://arxiv.org/abs/2203.02155", note: "The InstructGPT paper." },
        { kind: "read", title: "Scaling Laws for Reward Model Overoptimization", by: "Gao et al., 2022", url: "https://arxiv.org/abs/2210.10760", note: "What happens when training pushes a reward model too far." },
    ],
    "Prompts as specifications": [
        { kind: "video", title: "AI prompt engineering: A deep dive", by: "Anthropic", url: "https://www.youtube.com/watch?v=T9aRN5JkmL8&t=737s", note: "From 12:17: how to refine a prompt." },
        { kind: "read", title: "Prompt Engineering Guide", by: "DAIR.AI", url: "https://www.promptingguide.ai/", note: "A reference of prompting techniques with examples." },
    ],
    "Examples and reasoning": [
        { kind: "video", title: "Deep Dive into LLMs like ChatGPT", by: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=7xTGNNLPyMI&t=6416s", note: "From 1:46:56: why models need tokens to think." },
        { kind: "read", title: "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models", by: "Wei et al., 2022", url: "https://arxiv.org/abs/2201.11903", note: "The paper on worked reasoning in prompts." },
    ],
    "Structured output": [
        { kind: "video", title: "Pydantic is STILL all you need", by: "Jason Liu, AI Engineer", url: "https://www.youtube.com/watch?v=pZ4DIH2BVqg", note: "A talk on typed, validated model output." },
        { kind: "read", title: "Creating your first schema", by: "JSON Schema", url: "https://json-schema.org/learn/getting-started-step-by-step", note: "Types, required fields and nested objects." },
    ],
    "Embeddings and vector search": [
        { kind: "video", title: "Hierarchical Navigable Small Worlds (HNSW) Explained", by: "DataMListic", url: "https://www.youtube.com/watch?v=77QH0Y2PYKg", note: "How a fast approximate index works, in 8 minutes." },
        { kind: "read", title: "Approximate nearest neighbor search using HNSW graphs", by: "Malkov and Yashunin, 2016", url: "https://arxiv.org/abs/1603.09320", note: "The original HNSW paper." },
    ],
    "The RAG pipeline and chunking": [
        { kind: "video", title: "Learn RAG From Scratch", by: "freeCodeCamp.org", url: "https://www.youtube.com/watch?v=sVcwVQRHIc8&t=353s", note: "From 5:53: indexing, retrieval and generation in code." },
        { kind: "read", title: "Contextual retrieval in AI systems", by: "Anthropic", url: "https://www.anthropic.com/news/contextual-retrieval", note: "Measured results for adding context to chunks." },
        { kind: "read", title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks", by: "Lewis et al., 2020", url: "https://arxiv.org/abs/2005.11401", note: "The paper that gave RAG its name." },
    ],
    "Better retrieval and evaluation": [
        { kind: "video", title: "Learn RAG From Scratch", by: "freeCodeCamp.org", url: "https://www.youtube.com/watch?v=sVcwVQRHIc8&t=1700s", note: "From 28:20: RAG Fusion, which merges several rankings." },
        { kind: "read", title: "Lost in the Middle", by: "Liu et al., 2023", url: "https://arxiv.org/abs/2307.03172", note: "How the position of a fact affects the answer." },
    ],
    "Reasoning models": [
        { kind: "video", title: "Deep Dive into LLMs like ChatGPT", by: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=7xTGNNLPyMI&t=8082s", note: "From 2:14:42: reinforcement learning, then DeepSeek-R1 at 2:27:47." },
        { kind: "read", title: "Understanding Reasoning LLMs", by: "Sebastian Raschka", url: "https://magazine.sebastianraschka.com/p/understanding-reasoning-llms", note: "Four ways to build a reasoning model." },
        { kind: "read", title: "DeepSeek-R1", by: "DeepSeek-AI, 2025", url: "https://arxiv.org/abs/2501.12948", note: "Reasoning learned from rewards." },
        { kind: "read", title: "Reasoning Models Don't Always Say What They Think", by: "Chen et al., 2025", url: "https://arxiv.org/abs/2505.05410", note: "The study with the hints." },
    ],
    "How models read images": [
        { kind: "video", title: "An image is worth 16x16 words: ViT", by: "AI Coffee Break with Letitia", url: "https://www.youtube.com/watch?v=DVoHvmww2lQ&t=77s", note: "A 5-minute explanation of vision transformers." },
        { kind: "video", title: "But how do AI images and videos actually work?", by: "Welch Labs, on 3Blue1Brown", url: "https://www.youtube.com/watch?v=iv-5mZ_9CPY&t=217s", note: "From 3:37: CLIP and the shared space. The rest is about creating images." },
        { kind: "read", title: "Vision Language Models Explained", by: "Hugging Face", url: "https://huggingface.co/blog/vlms", note: "Encoder, projector and language model, with open models to try." },
        { kind: "read", title: "An Image is Worth 16x16 Words", by: "Dosovitskiy et al., 2020", url: "https://arxiv.org/abs/2010.11929", note: "The vision transformer paper." },
        { kind: "read", title: "Vision", by: "Claude documentation", url: "https://platform.claude.com/docs/en/build-with-claude/vision", note: "How one provider counts image tokens, and its limits." },
    ],
    "Choosing a model": [
        { kind: "video", title: "How to Choose the Right LLM for Your Project", by: "Marina Wyss", url: "https://www.youtube.com/watch?v=n4NokjyAklg&t=919s", note: "From 15:19: a decision matrix. The models named change quickly." },
        { kind: "read", title: "Your AI Product Needs Evals", by: "Hamel Husain", url: "https://hamel.dev/blog/posts/evals/", note: "How to build the test set you need for a fair comparison." },
    ],
    "Matching pictures and words": [
        { kind: "video", title: "But how do AI images and videos actually work?", by: "Welch Labs for 3Blue1Brown", url: "https://www.youtube.com/watch?v=iv-5mZ_9CPY&t=238s", note: "From 3:58: how CLIP is trained, and arithmetic with its vectors." },
        { kind: "read", title: "CLIP: Connecting text and images", by: "OpenAI", url: "https://openai.com/index/clip/", note: "The idea, the results and the known limits." },
        { kind: "read", title: "Learning Transferable Visual Models From Natural Language Supervision", by: "Radford et al., 2021", url: "https://arxiv.org/abs/2103.00020", note: "The CLIP paper." },
    ],
    "From noise to image": [
        { kind: "video", title: "But how do AI images and videos actually work?", by: "Welch Labs for 3Blue1Brown", url: "https://www.youtube.com/watch?v=iv-5mZ_9CPY&t=505s", note: "From 8:25: diffusion shown with points on a spiral, and why skipping steps blurs the result." },
        { kind: "read", title: "The Illustrated Stable Diffusion", by: "Jay Alammar", url: "https://jalammar.github.io/illustrated-stable-diffusion/", note: "All the parts of an image generator as pictures." },
        { kind: "read", title: "The Annotated Diffusion Model", by: "Hugging Face", url: "https://huggingface.co/blog/annotated-diffusion", note: "The first practical version in PyTorch, line by line." },
        { kind: "read", title: "Denoising Diffusion Implicit Models", by: "Song et al., 2020", url: "https://arxiv.org/abs/2010.02502", note: "The faster way to create images." },
    ],
    "Steering with a prompt": [
        { kind: "video", title: "But how do AI images and videos actually work?", by: "Welch Labs for 3Blue1Brown", url: "https://www.youtube.com/watch?v=iv-5mZ_9CPY&t=1665s", note: "From 27:45: why the prompt alone is not enough, and how guidance helps." },
        { kind: "read", title: "Stable Diffusion with Diffusers", by: "Hugging Face", url: "https://huggingface.co/blog/stable_diffusion", note: "Seeds, steps and guidance scale in code." },
        { kind: "read", title: "Classifier-Free Diffusion Guidance", by: "Ho and Salimans, 2022", url: "https://arxiv.org/abs/2207.12598", note: "The paper behind the guidance scale." },
    ],
    "When to fine-tune": [
        { kind: "video", title: "Prompt Engineering, RAG, and Fine-tuning", by: "Mark Hennings", url: "https://www.youtube.com/watch?v=YVWxbHJakgg&t=383s", note: "From 6:23: what fine-tuning does, and common misconceptions." },
        { kind: "read", title: "Does Fine-Tuning LLMs on New Knowledge Encourage Hallucinations?", by: "Gekhman et al., 2024", url: "https://arxiv.org/abs/2405.05904", note: "A controlled test of teaching new facts." },
    ],
    "How LoRA works": [
        { kind: "video", title: "What is Low-Rank Adaptation (LoRA)", by: "Edward Hu", url: "https://www.youtube.com/watch?v=DhRoTONcyZE", note: "A 7-minute explanation by one of the inventors. Choosing the rank starts at 3:14." },
        { kind: "read", title: "LoRA: Low-Rank Adaptation of Large Language Models", by: "Hu et al., 2021", url: "https://arxiv.org/abs/2106.09685", note: "The original paper." },
        { kind: "read", title: "QLoRA: Efficient Finetuning of Quantized LLMs", by: "Dettmers et al., 2023", url: "https://arxiv.org/abs/2305.14314", note: "LoRA on top of a 4-bit model." },
    ],
    "Preparing the dataset": [
        { kind: "video", title: "Deep Dive into LLMs like ChatGPT", by: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=7xTGNNLPyMI&t=3666s", note: "From 1:01:06: what conversation training data looks like." },
        { kind: "read", title: "LIMA: Less Is More for Alignment", by: "Zhou et al., 2023", url: "https://arxiv.org/abs/2305.11206", note: "What 1,000 careful examples can do." },
    ],
    "Tool calling": [
        { kind: "video", title: "Deep Dive into LLMs like ChatGPT", by: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=7xTGNNLPyMI&t=4832s", note: "From 1:20:32: hallucinations, and how tools help." },
        { kind: "read", title: "Building effective agents", by: "Anthropic", url: "https://www.anthropic.com/engineering/building-effective-agents", note: "Appendix 2 covers how to describe tools to a model." },
    ],
    "The agent loop": [
        { kind: "video", title: "Tips for building AI agents", by: "Anthropic", url: "https://www.youtube.com/watch?v=LP5OCa20Zpg&t=26s", note: "From 0:26: agents, workflows and the difference." },
        { kind: "read", title: "Building effective agents", by: "Anthropic", url: "https://www.anthropic.com/engineering/building-effective-agents", note: "Common workflow patterns, and when an agent is worth it." },
        { kind: "read", title: "ReAct: Synergizing Reasoning and Acting in Language Models", by: "Yao et al., 2022", url: "https://arxiv.org/abs/2210.03629", note: "The paper on mixing reasoning steps with actions." },
    ],
    "Agent safety": [
        { kind: "video", title: "OWASP LLM01: Prompt Injection Explained", by: "Giskard", url: "https://www.youtube.com/watch?v=zDZqLyhLAa0", note: "An overview of the risk." },
        { kind: "read", title: "The lethal trifecta for AI agents", by: "Simon Willison", url: "https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/", note: "Why three abilities together are dangerous." },
        { kind: "read", title: "LLM01: Prompt Injection", by: "OWASP", url: "https://genai.owasp.org/llmrisk/llm01-prompt-injection/", note: "A checklist of ways to reduce the risk." },
    ],
    "When to build an agent": [
        { kind: "video", title: "How We Build Effective Agents", by: "Barry Zhang, Anthropic", url: "https://www.youtube.com/watch?v=D7_ipDqhtwk&t=177s", note: "From 2:57: the four questions. At 7:51: thinking like your agent." },
        { kind: "read", title: "How we built our multi-agent research system", by: "Anthropic", url: "https://www.anthropic.com/engineering/multi-agent-research-system", note: "When several agents are worth the extra tokens, and when not." },
    ],
    "Designing tools for agents": [
        { kind: "video", title: "The #1 Mistake Building MCP Tools", by: "Sam Partee, Agentic AI Foundation", url: "https://www.youtube.com/watch?v=q1CG02bYEqY&t=81s", note: "From 1:21: why endpoints make poor tools. The speaker's company sells tools for agents." },
        { kind: "read", title: "Writing effective tools for agents", by: "Anthropic", url: "https://www.anthropic.com/engineering/writing-tools-for-agents", note: "Principles, with examples of good and bad results and errors." },
        { kind: "read", title: "Advanced tool use", by: "Anthropic", url: "https://www.anthropic.com/engineering/advanced-tool-use", note: "The source of the figures on tool search." },
    ],
    "Managing the context window": [
        { kind: "video", title: "Build Hour: Agent Memory Patterns", by: "OpenAI", url: "https://www.youtube.com/watch?v=WsGVXiWzTpI&t=1213s", note: "From 20:13: context engineering techniques, with a demo." },
        { kind: "read", title: "Effective context engineering for AI agents", by: "Anthropic", url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents", note: "Compaction, notes and sub-agents in detail." },
        { kind: "read", title: "Context Rot", by: "Chroma", url: "https://research.trychroma.com/context-rot", note: "The tests on 18 models." },
        { kind: "read", title: "RULER: What's the Real Context Size of Your Long-Context Language Models?", by: "Hsieh et al., 2024", url: "https://arxiv.org/abs/2404.06654", note: "A harder test than finding one sentence." },
    ],
    "Memory between sessions": [
        { kind: "video", title: "Build Hour: Agent Memory Patterns", by: "OpenAI", url: "https://www.youtube.com/watch?v=WsGVXiWzTpI", note: "Short-term and long-term memory, with demos and questions." },
        { kind: "read", title: "Effective context engineering for AI agents", by: "Anthropic", url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents", note: "The part on structured notes fits this lesson." },
    ],
    "Model Context Protocol": [
        { kind: "video", title: "Building Agents with Model Context Protocol", by: "AI Engineer", url: "https://www.youtube.com/watch?v=kQmXtrmQ5Zg", note: "A full workshop. The ideas still hold, but the protocol has changed since." },
        { kind: "read", title: "Architecture overview", by: "Model Context Protocol", url: "https://modelcontextprotocol.io/docs/learn/architecture", note: "The current design, with example messages." },
        { kind: "read", title: "Security Best Practices", by: "Model Context Protocol", url: "https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices", note: "Read this before you run or publish a server." },
    ],
    "Agent skills": [
        { kind: "video", title: "5 Best Practices for Building AI Agent Skills", by: "IBM Technology", url: "https://www.youtube.com/watch?v=qYNs80FKIVc", note: "Descriptions, lean instructions, scripts and safety in 13 minutes." },
        { kind: "read", title: "Specification", by: "Agent Skills", url: "https://agentskills.io/specification", note: "The rules checked in the exercise." },
        { kind: "read", title: "Skill authoring best practices", by: "Claude documentation", url: "https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices", note: "Good and bad examples of descriptions and instructions." },
        { kind: "read", title: "ToxicSkills", by: "Snyk, 2026", url: "https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/", note: "The scan of 3,984 public skills, and how the attacks work." },
    ],
    "Evaluations": [
        { kind: "video", title: "LLM Evals: Common Mistakes", by: "Hamel Husain", url: "https://www.youtube.com/watch?v=GL0XhAj5LPE&t=925s", note: "From 15:25: use binary labels, and look at your data." },
        { kind: "read", title: "Your AI Product Needs Evals", by: "Hamel Husain", url: "https://hamel.dev/blog/posts/evals/", note: "A case study with three levels of evaluation." },
        { kind: "read", title: "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena", by: "Zheng et al., 2023", url: "https://arxiv.org/abs/2306.05685", note: "How well model graders agree with people." },
    ],
    "Latency and cost": [
        { kind: "video", title: "Building LLM Applications for Production", by: "Chip Huyen", url: "https://www.youtube.com/watch?v=spamOhG7BOA", note: "A talk on the main challenges of running LLMs in production." },
        { kind: "read", title: "Prompt caching", by: "Claude documentation", url: "https://platform.claude.com/docs/en/build-with-claude/prompt-caching", note: "How one provider's cache works, with prices and limits." },
    ],
    "Monitoring and rollout": [
        { kind: "video", title: "LLM Evals: Common Mistakes", by: "Hamel Husain", url: "https://www.youtube.com/watch?v=GL0XhAj5LPE&t=1540s", note: "From 25:40: why you still need online tests." },
        { kind: "read", title: "Exponential Backoff and Jitter", by: "AWS Architecture Blog", url: "https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/", note: "Simulations that show why retries need randomness." },
        { kind: "read", title: "Monitoring Distributed Systems", by: "Google SRE Book", url: "https://sre.google/sre-book/monitoring-distributed-systems/", note: "What to measure, and what deserves an alert." },
    ],
    "Prompt caching": [
        { kind: "video", title: "Prompt Caching Explained: Stop Overpaying for AI Agents", by: "Hugging Face", url: "https://www.youtube.com/watch?v=SkM4k4SKvCM", note: "What is cached and what breaks it. Practical advice starts at 9:19. Check prices and defaults in the documentation." },
        { kind: "read", title: "Prompt caching", by: "Claude documentation", url: "https://platform.claude.com/docs/en/build-with-claude/prompt-caching", note: "Prices, minimum lengths and a table of what breaks the cache." },
        { kind: "read", title: "Prompt caching", by: "OpenAI documentation", url: "https://developers.openai.com/api/docs/guides/prompt-caching", note: "The same idea with a second provider's rules." },
        { kind: "read", title: "How We Cut LLM Costs by 59% With Prompt Caching", by: "ProjectDiscovery, 2026", url: "https://projectdiscovery.io/blog/how-we-cut-llm-cost-with-prompt-caching", note: "A case study with code and measurements." },
    ],
    "Error analysis": [
        { kind: "video", title: "LLM Evals: Common Mistakes", by: "Hamel Husain", url: "https://www.youtube.com/watch?v=GL0XhAj5LPE&t=1060s", note: "From 17:40: why reading traces pays off, and when to stop." },
        { kind: "read", title: "AI Evals: Everything You Need to Know", by: "Hamel Husain and Shreya Shankar", url: "https://hamel.dev/blog/posts/evals-faq/", note: "Answers to common questions, with advice on how many traces to read." },
    ],
    "Judges you can trust": [
        { kind: "video", title: "LLM Evals: Common Mistakes", by: "Hamel Husain", url: "https://www.youtube.com/watch?v=GL0XhAj5LPE&t=734s", note: "From 12:14: one judge for each failure, and pass or fail instead of a scale." },
        { kind: "read", title: "Who Validates the Validators?", by: "Shankar et al., 2024", url: "https://arxiv.org/abs/2404.12272", note: "A study of people building graders, and of how their criteria change." },
    ],
    "Small test sets and honest numbers": [
        { kind: "video", title: "LLM Evals: Common Mistakes", by: "Hamel Husain", url: "https://www.youtube.com/watch?v=GL0XhAj5LPE&t=1286s", note: "From 21:26: test sets with six examples, leakage and online checks." },
        { kind: "read", title: "Confidence intervals for proportions", by: "NIST Engineering Statistics Handbook", url: "https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm", note: "The formula used in the exercise." },
    ],
    "Testing agents": [
        { kind: "video", title: "SWE-rebench: Lessons from Evaluating Coding Agents", by: "Ibragim Badertdinov, AI Engineer", url: "https://www.youtube.com/watch?v=wcUJWP6WpGM&t=655s", note: "From 10:55: how agents found the answer instead of solving the task." },
        { kind: "video", title: "Testing the Nondeterministic: Evals and Experiments for Agent Systems", by: "Felipe Perez, StreamNative", url: "https://www.youtube.com/watch?v=9lNEoDFuw_o&t=372s", note: "From 6:12: simulated users, fake tools and graders." },
        { kind: "read", title: "Demystifying evals for AI agents", by: "Anthropic", url: "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents", note: "A practical guide, from the first 20 tasks to a full suite." },
    ],
    "Once or every time": [
        { kind: "video", title: "Testing the Nondeterministic: Evals and Experiments for Agent Systems", by: "Felipe Perez, StreamNative", url: "https://www.youtube.com/watch?v=9lNEoDFuw_o&t=808s", note: "From 13:28: comparing two versions with repeated runs." },
        { kind: "read", title: "Demystifying evals for AI agents", by: "Anthropic", url: "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents", note: "The part on non-determinism compares pass@k and pass^k." },
        { kind: "read", title: "tau-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains", by: "Yao et al., 2024", url: "https://arxiv.org/abs/2406.12045", note: "The paper that introduced pass^k." },
    ],
    "Memory for weights and cache": [
        { kind: "video", title: "The KV Cache: Memory Usage in Transformers", by: "Efficient NLP", url: "https://www.youtube.com/watch?v=80bIUggRJf4", note: "How the cache works. The memory example starts at 5:55." },
        { kind: "read", title: "Transformer Inference Arithmetic", by: "kipply", url: "https://kipp.ly/transformer-inference-arithmetic/", note: "Estimate memory and speed with simple formulas." },
    ],
    "Batching and throughput": [
        { kind: "video", title: "Continuous Batching", by: "Ready Tensor", url: "https://www.youtube.com/watch?v=iiyu86UZwGg", note: "A step-by-step simulation in 8 minutes." },
        { kind: "read", title: "Continuous batching from first principles", by: "Hugging Face", url: "https://huggingface.co/blog/continuous_batching", note: "From attention to batching, with diagrams." },
        { kind: "read", title: "Efficient Memory Management for LLM Serving with PagedAttention", by: "Kwon et al., 2023", url: "https://arxiv.org/abs/2309.06180", note: "The paper behind vLLM." },
    ],
    "Quantisation and speculative decoding": [
        { kind: "video", title: "Deep Dive: Optimizing LLM inference", by: "Julien Simon", url: "https://www.youtube.com/watch?v=hMs8VNRy5Ys&t=977s", note: "From 16:17: speculative decoding and its variants." },
        { kind: "read", title: "GPTQ: Accurate Post-Training Quantization", by: "Frantar et al., 2022", url: "https://arxiv.org/abs/2210.17323", note: "Large models in 3 or 4 bits." },
        { kind: "read", title: "Fast Inference from Transformers via Speculative Decoding", by: "Leviathan et al., 2022", url: "https://arxiv.org/abs/2211.17192", note: "The original paper." },
    ],
    "Working with coding agents": [
        { kind: "video", title: "Claude Code best practices", by: "Cal Rueb, Anthropic", url: "https://www.youtube.com/watch?v=gv0WHhKelSE", note: "A 26-minute conference talk from May 2025, by the company that makes the tool. The guide below is newer." },
        { kind: "read", title: "Best practices for Claude Code", by: "Claude Code documentation", url: "https://code.claude.com/docs/en/best-practices", note: "Specific tasks, checks the agent can run, and rules it cannot skip. Much of it applies to other coding agents." },
        { kind: "read", title: "Small CLs", by: "Google Engineering Practices", url: "https://google.github.io/eng-practices/review/developer/small-cls.html", note: "Why small changes are easier to review. A CL is one change sent for review." },
        { kind: "read", title: "Many SWE-bench-Passing PRs Would Not Be Merged into Main", by: "METR, 2026", url: "https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/", note: "What maintainers thought of code that had passed the tests." },
        { kind: "read", title: "Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity", by: "Becker et al., METR, 2025", url: "https://arxiv.org/abs/2507.09089", note: "The trial that found a 19% slowdown." },
        { kind: "read", title: "We are Changing our Developer Productivity Experiment Design", by: "METR, 2026", url: "https://metr.org/blog/2026-02-24-uplift-update/", note: "The later figures, and why METR does not fully trust them." },
    ],
    "Agents that use a computer": [
        { kind: "video", title: "How AI Agents See Your Website: Pixels, DOM or the Accessibility Tree", by: "Pixel Grid UI", url: "https://www.youtube.com/watch?v=kmZ3jAsBC64&t=65s", note: "From 1:05: three ways to read a page. At 5:06: how to repair a page that agents cannot use." },
        { kind: "read", title: "Computer use tool", by: "Claude documentation", url: "https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool", note: "How screenshots and clicks work in practice, with security advice." },
        { kind: "read", title: "Beyond Browsing: API-Based Web Agents", by: "Song et al., 2024", url: "https://arxiv.org/abs/2410.16464", note: "The comparison of browsing, APIs and both. The figures are from version 3 (2025)." },
        { kind: "read", title: "OSWorld", by: "Xie et al., 2024", url: "https://arxiv.org/abs/2404.07972", note: "The first version of the desktop benchmark." },
        { kind: "read", title: "OSWorld 2.0", by: "Yuan et al., 2026", url: "https://arxiv.org/abs/2606.29537", note: "Longer tasks, and how agents fail at them." },
    ],
    "Several agents together": [
        { kind: "video", title: "AI agent topologies: The science & engineering of AI agent swarms", by: "Boris Cherny and Katelyn Lesse, Lex Clips", url: "https://www.youtube.com/watch?v=hsEXSfCd5_w&t=227s", note: "From 3:47: why more agents are not always better. At 5:45: where the gains come from. Both guests work at Anthropic." },
        { kind: "read", title: "How we built our multi-agent research system", by: "Anthropic, 2025", url: "https://www.anthropic.com/engineering/multi-agent-research-system", note: "The case for a team, with advice on giving workers clear tasks." },
        { kind: "read", title: "Don't Build Multi-Agents", by: "Walden Yan, Cognition, 2025", url: "https://cognition.com/blog/dont-build-multi-agents", note: "The case against, with a clear example of two workers that do not agree." },
        { kind: "read", title: "Multi-Agents: What's Actually Working", by: "Walden Yan, Cognition, 2026", url: "https://cognition.com/blog/multi-agents-working", note: "What changed ten months later, and why only one agent should write." },
        { kind: "read", title: "Building multi-agent systems: When and how to use them", by: "Anthropic, 2026", url: "https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them", note: "Three situations where a team helps, and how to divide the work." },
        { kind: "read", title: "Why Do Multi-Agent LLM Systems Fail?", by: "Cemri et al., 2025", url: "https://arxiv.org/abs/2503.13657", note: "The 14 kinds of failure, with examples." },
    ],
    "Threat modelling an LLM app": [
        { kind: "video", title: "Breaking the Lethal Trifecta: Architectural Prompt Injection Defenses", by: "Andrew Bullen, Stripe, at BSidesCharm", url: "https://www.youtube.com/watch?v=cmsfzggkJ3Q&t=379s", note: "From 6:19: the three ingredients, and which one Stripe chose to remove. At 8:24: harmful actions." },
        { kind: "read", title: "LLM01:2026 Prompt Injection", by: "OWASP", url: "https://genai.owasp.org/llm2026/llm012026-prompt-injection/", note: "How injected text arrives and spreads, with example scenarios." },
        { kind: "read", title: "Agents Rule of Two", by: "Meta", url: "https://ai.meta.com/blog/practical-ai-agent-security/", note: "Three example agents, and what each one gives up." },
        { kind: "read", title: "EchoLeak", by: "Reddy and Gujral", url: "https://arxiv.org/abs/2509.10540", note: "A case study of one real flaw and why several defences failed." },
    ],
    "Limiting the damage of prompt injection": [
        { kind: "video", title: "Breaking the Lethal Trifecta: Architectural Prompt Injection Defenses", by: "Andrew Bullen, Stripe, at BSidesCharm", url: "https://www.youtube.com/watch?v=cmsfzggkJ3Q&t=599s", note: "From 9:59: controlling web access without losing useful data. At 12:11: approvals that people still read." },
        { kind: "read", title: "Design Patterns for Securing LLM Agents", by: "Simon Willison", url: "https://simonwillison.net/2025/Jun/13/prompt-injection-design-patterns/", note: "A readable summary of six patterns, with a link to the paper." },
        { kind: "read", title: "Defeating Prompt Injections by Design", by: "Debenedetti et al.", url: "https://arxiv.org/abs/2503.18813", note: "The CaMeL paper." },
        { kind: "read", title: "The Attacker Moves Second", by: "Nasr et al.", url: "https://arxiv.org/abs/2510.09023", note: "Why 12 published defences failed against attackers who adapt." },
    ],
    "Testing your own defences": [
        { kind: "video", title: "Red Team an AI App with Promptfoo", by: "Promptfoo", url: "https://www.youtube.com/watch?v=e7MlDhfN22s", note: "A test of a demo payment assistant. At 11:20: correcting a false alarm. The speaker works for the company that makes the tool." },
        { kind: "read", title: "AgentDojo", by: "Debenedetti et al.", url: "https://arxiv.org/abs/2406.13352", note: "The source of the figures, and a public test environment for agents." },
        { kind: "read", title: "Prompt injection is not SQL injection", by: "UK National Cyber Security Centre", url: "https://www.ncsc.gov.uk/blog-post/prompt-injection-is-not-sql-injection", note: "Why the risk remains, and what to log." },
    ],
    "From sound to text": [
        { kind: "video", title: "Mel Spectrograms Explained Easily", by: "Valerio Velardo - The Sound of AI", url: "https://www.youtube.com/watch?v=9GHCiiDLHQ4", note: "What the mel scale is, and how a mel spectrogram differs from a normal one." },
        { kind: "read", title: "Robust Speech Recognition via Large-Scale Weak Supervision", by: "Radford et al., 2022", url: "https://arxiv.org/abs/2212.04356", note: "The Whisper paper. Section 3.2 explains the weak points of word error rate." },
        { kind: "read", title: "Careless Whisper: Speech-to-Text Hallucination Harms", by: "Koenecke et al., 2024", url: "https://arxiv.org/abs/2402.08021", note: "Examples of text that nobody said, and who is affected most." },
    ],
    "From text to speech": [
        { kind: "video", title: "Research Paper Explained - Neural Text To Speech basics: Tacotron2!", by: "RR with deku", url: "https://www.youtube.com/watch?v=8HQmOe_DfV0", note: "An informal walk through the paper. The first 7 minutes give the overview, and spectrograms start at 7:01." },
        { kind: "read", title: "Neural Codec Language Models are Zero-Shot Text to Speech Synthesizers", by: "Wang et al., 2023", url: "https://arxiv.org/abs/2301.02111", note: "The VALL-E paper: speech as tokens, and a voice from 3 seconds of sound." },
        { kind: "read", title: "Warning: Humans cannot reliably detect speech deepfakes", by: "Mai et al., PLOS ONE, 2023", url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0285333", note: "The listening test with 529 people." },
        { kind: "read", title: "Article 50: Transparency obligations", by: "EU Artificial Intelligence Act", url: "https://artificialintelligenceact.eu/article/50/", note: "The text of the EU rules on telling people and labelling generated content." },
    ],
    "Building a voice agent": [
        { kind: "video", title: "Voice agent architecture explained: STT to LLM to TTS vs speech-to-speech, latency budget", by: "speech world", url: "https://www.youtube.com/watch?v=h9NTyfsI5ac&t=260s", note: "From 4:20: a latency budget, line by line. Interruptions start at 14:24." },
        { kind: "read", title: "Voice agents", by: "OpenAI documentation", url: "https://developers.openai.com/api/docs/guides/voice-agents", note: "When to use a chain and when to use a speech-to-speech model." },
        { kind: "read", title: "Turn detection and interruptions", by: "LiveKit documentation", url: "https://docs.livekit.io/agents/logic/turns/", note: "The settings a real framework offers, with their trade-offs." },
        { kind: "read", title: "Universals and cultural variation in turn-taking in conversation", by: "Stivers et al., PNAS, 2009", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2705608/", note: "How long people wait before they answer, in 10 languages." },
        { kind: "read", title: "VoiceBench: Benchmarking LLM-Based Voice Assistants", by: "Chen et al., 2024", url: "https://arxiv.org/abs/2410.17196", note: "Chains against speech models. It scores the text of the answers, not the speed or the voice." },
    ],
    "Approximate nearest neighbours": [
        { kind: "video", title: "Vector Search & Approximate Nearest Neighbors (ANN)", by: "Mustafa Zaki", url: "https://www.youtube.com/watch?v=chz74Mtd1AA&t=302s", note: "From 5:02: exact search, then IVF at about 7:00 and HNSW at about 9:00." },
        { kind: "read", title: "Guidelines to choose an index", by: "FAISS documentation", url: "https://github.com/facebookresearch/faiss/wiki/Guidelines-to-choose-an-index", note: "Which index to use for your size, memory and accuracy." },
        { kind: "read", title: "Indexing 1M vectors", by: "FAISS documentation", url: "https://github.com/facebookresearch/faiss/wiki/Indexing-1M-vectors", note: "The speed and recall numbers, under \"HNSW benchmarks\"." },
        { kind: "read", title: "Approximate nearest neighbor search using HNSW graphs", by: "Malkov and Yashunin, 2016", url: "https://arxiv.org/abs/1603.09320", note: "The original HNSW paper." },
    ],
    "Smaller vectors and rescoring": [
        { kind: "video", title: "Exploring Matryoshka Embedding Models", by: "Omarnj", url: "https://www.youtube.com/watch?v=xCtFzg0wNfs&t=147s", note: "From 2:27: the idea, the training and the use. It does not cover int8 or binary." },
        { kind: "read", title: "Binary and Scalar Embedding Quantization", by: "Hugging Face, 2024", url: "https://huggingface.co/blog/embedding-quantization", note: "int8, binary and rescoring, with code and results for several models." },
        { kind: "read", title: "Introduction to Matryoshka Embedding Models", by: "Hugging Face, 2024", url: "https://huggingface.co/blog/matryoshka", note: "How to train a model and cut its vectors, with code." },
        { kind: "read", title: "Matryoshka Representation Learning", by: "Kusupati et al., 2022", url: "https://arxiv.org/abs/2205.13147", note: "The original paper." },
    ],
    "Measuring search quality": [
        { kind: "video", title: "Evaluation Measures for Search and Recommender Systems", by: "James Briggs", url: "https://www.youtube.com/watch?v=BD9TkvEsKwM&t=368s", note: "From 6:08: recall@k, then MRR at about 10:15 and nDCG at about 19:30, with Python." },
        { kind: "read", title: "Information retrieval system evaluation", by: "Manning, Raghavan and Schütze, 2008", url: "https://web.archive.org/web/20240413222233/https://nlp.stanford.edu/IR-book/html/htmledition/information-retrieval-system-evaluation-1.html", note: "A short textbook section on test collections. This is an archived copy." },
        { kind: "read", title: "BEIR: A Heterogeneous Benchmark for Zero-shot Evaluation of Information Retrieval Models", by: "Thakur et al., 2021", url: "https://arxiv.org/abs/2104.08663", note: "Section 6 has the study of missing judgements." },
    ],
};
