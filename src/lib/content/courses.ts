export type Level = "Beginner" | "Intermediate" | "Advanced";

export interface Lesson {
    title: string;
    minutes: number;
    /** Other words people use for this topic, for the tutor's search. */
    keywords?: string;
    /** Markdown, rendered by components/shared/markdown.tsx */
    body: string;
}

export interface QuizQuestion {
    question: string;
    options: string[];
    answer: number;
}

export interface Course {
    slug: string;
    title: string;
    topic: string;
    level: Level;
    description: string;
    tags: string[];
    lessons: Lesson[];
    quiz: QuizQuestion[];
}

export const COURSES: Course[] = [
    {
        slug: "python-for-ai",
        title: "Python for AI Engineers",
        topic: "Python",
        level: "Beginner",
        description: "The slice of Python and NumPy you use every day when working with models.",
        tags: ["Python", "NumPy"],
        lessons: [
            {
                title: "Arrays and shapes",
                minutes: 8,
                body: `Models work on **arrays**, not single numbers. The shape of an array tells you what each axis means: a batch of 32 sentences, 128 tokens each, with 768 numbers per token has shape \`(32, 128, 768)\`.

Most bugs in model code are shape bugs, so print shapes early:

\`\`\`python
import numpy as np
x = np.zeros((32, 128, 768))
print(x.mean(axis=1).shape)  # (32, 768)
\`\`\`

Reducing over an axis removes it. Here we averaged over the tokens and kept one vector per sentence.`,
            },
            {
                title: "Vectorisation and broadcasting",
                minutes: 9,
                body: `A Python loop handles one number at a time. A **vectorised** operation hands the whole array to compiled code and is often many times faster.

**Broadcasting** lets arrays of different shapes combine. NumPy lines up shapes from the right, and an axis of size 1 stretches to match:

\`\`\`python
scores = np.random.rand(4, 3)
scores - scores.mean(axis=1, keepdims=True)  # (4, 3) - (4, 1)
\`\`\`

Without \`keepdims=True\` the mean has shape \`(4,)\`, which does not line up with \`(4, 3)\` and raises an error.`,
            },
            {
                title: "Generators for large data",
                minutes: 7,
                body: `Datasets are often bigger than memory. A **generator** yields one item at a time instead of building a full list:

\`\`\`python
import json

def read_jsonl(path):
    with open(path) as f:
        for line in f:
            yield json.loads(line)
\`\`\`

Memory use stays flat however long the file is. The trade-off is that you can only go through it once, and you cannot ask for its length.`,
            },
        ],
        quiz: [
            { question: "x has shape (8, 10, 64). What is the shape of x.mean(axis=1)?", options: ["(8, 64)", "(10, 64)", "(8, 10)", "(8, 1, 64)"], answer: 0 },
            { question: "Which shapes can be broadcast together?", options: ["(4, 3) and (4,)", "(4, 3) and (4, 1)", "(4, 3) and (2, 3)", "(4, 3) and (4, 2)"], answer: 1 },
            { question: "What is the main benefit of reading a file with a generator?", options: ["Random access to rows", "It is type-checked", "Memory use stays flat", "It can be read many times"], answer: 2 },
        ],
    },
    {
        slug: "machine-learning-basics",
        title: "Machine Learning Basics",
        topic: "ML basics",
        level: "Beginner",
        description: "Loss, gradient descent and how to tell whether a model has really learned.",
        tags: ["Loss", "Evaluation"],
        lessons: [
            {
                title: "Loss functions",
                minutes: 9,
                body: `A **loss function** turns "how wrong is the model?" into one number that training can lower.

- **Mean squared error** suits predicting a quantity. Large errors are punished much more than small ones.
- **Cross-entropy** suits picking a class. It is \`-log(p)\`, where \`p\` is the probability the model gave to the right answer.

If the model gives the right class 0.9, the loss is about 0.11. If it gives 0.01, the loss is about 4.6. Being confidently wrong is expensive, which is the behaviour we want.`,
            },
            {
                title: "Gradient descent",
                minutes: 10,
                body: `The **gradient** says how the loss changes as each weight changes. Gradient descent steps the other way:

\`\`\`python
w = w - learning_rate * gradient
\`\`\`

The **learning rate** matters most. Too high and the loss jumps around or explodes; too low and training crawls. In practice we estimate the gradient on a small **mini-batch**, which is noisy but far cheaper than using all the data for each step.`,
            },
            {
                title: "Overfitting and data splits",
                minutes: 9,
                body: `A model that memorises its training data looks perfect and then fails on new data. That is **overfitting**.

Split the data in three:

- **Train**: used to fit the weights.
- **Validation**: used to choose settings and decide when to stop.
- **Test**: used once, at the end, for an honest score.

If training loss keeps falling while validation loss rises, the model is overfitting. More data, regularisation or stopping earlier can help. Watch for **leakage** too: the same user or document in two splits makes scores look better than they are.`,
            },
        ],
        quiz: [
            { question: "Cross-entropy loss is highest when the model is…", options: ["Unsure", "Confident and right", "Confident and wrong", "Trained with small batches"], answer: 2 },
            { question: "Training loss falls while validation loss rises. What is happening?", options: ["Underfitting", "Overfitting", "The learning rate is zero", "The test set leaked"], answer: 1 },
            { question: "What should the test set be used for?", options: ["Choosing the learning rate", "Early stopping", "One final honest score", "Extra training data"], answer: 2 },
        ],
    },
    {
        slug: "neural-networks",
        title: "Neural Networks from Scratch",
        topic: "Deep learning",
        level: "Beginner",
        description: "Layers, activations, backpropagation and the tricks that keep training stable.",
        tags: ["Backprop", "Optimisation"],
        lessons: [
            {
                title: "Layers and activations",
                minutes: 8,
                body: `A dense layer computes \`y = activation(x @ W + b)\`. The matrix mixes the inputs and the **activation** bends the result.

Without the activation, stacking layers is pointless: two linear layers in a row equal one linear layer. **ReLU** (\`max(0, x)\`) is the simple default. **GELU** is a smoother version used in many transformers.`,
            },
            {
                title: "Backpropagation",
                minutes: 12,
                body: `**Backpropagation** is the chain rule applied from the loss back to the inputs. Each operation needs to know only its own local derivative.

For \`loss = (w * x - y)^2\` with \`w = 2\`, \`x = 3\`, \`y = 5\`:

- Forward: \`w * x = 6\`, error \`= 1\`, loss \`= 1\`.
- Backward: d loss / d error \`= 2 * 1 = 2\`, and d error / d w \`= x = 3\`.
- Gradient for \`w\` is \`2 * 3 = 6\`.

Frameworks record the forward pass and do these steps for you. The forward values must be kept for the backward pass, which is why training needs much more memory than inference.`,
            },
            {
                title: "Keeping training stable",
                minutes: 10,
                body: `Deep networks multiply many derivatives together, so gradients can vanish or explode.

- **Residual connections** (\`x + f(x)\`) give gradients a direct path back.
- **Normalisation** keeps activations in a sensible range.
- **Gradient clipping** scales a gradient down when its length passes a limit.
- **Learning-rate warm-up** starts with small steps while statistics are still noisy.

When the loss turns into \`NaN\`, lower the learning rate first, then check the data for bad values.`,
            },
        ],
        quiz: [
            { question: "Why do networks need non-linear activations?", options: ["They save memory", "Stacked linear layers collapse into one", "They remove the need for a loss", "They speed up data loading"], answer: 1 },
            { question: "loss = (w·x − y)², with w=1, x=2, y=1. What is the gradient for w?", options: ["1", "2", "4", "8"], answer: 2 },
            { question: "What does gradient clipping do?", options: ["Deletes small gradients", "Limits the gradient's length", "Freezes early layers", "Raises the learning rate"], answer: 1 },
        ],
    },
    {
        slug: "transformers",
        title: "Transformers and LLMs",
        topic: "Transformers",
        level: "Intermediate",
        description: "Tokens, self-attention and how a language model writes text one token at a time.",
        tags: ["Attention", "Tokenization", "LLM"],
        lessons: [
            {
                title: "Tokenization",
                keywords: "tokenizer token BPE byte-pair encoding",
                minutes: 8,
                body: `Most language models do not read text letter by letter. A **tokenizer** first cuts it into pieces, called tokens, and gives each an ID.

**Byte-pair encoding (BPE)** starts from single characters or bytes and keeps merging the most frequent neighbouring pair. Common words become one token, and rare words split into several.

This explains some odd behaviour: models can struggle to count letters in a word, and text in some languages costs more because it splits into more tokens. Try it in the [Tokenizer playground](/playground/tokenizer).`,
            },
            {
                title: "Self-attention",
                minutes: 14,
                body: `**Self-attention** lets each token gather information from the others. Every token produces three vectors:

- a **query**: what am I looking for?
- a **key**: what do I contain?
- a **value**: what do I pass on?

\`\`\`python
scores = Q @ K.T / sqrt(d_k)
weights = softmax(scores)
output = weights @ V
\`\`\`

Dividing by \`sqrt(d_k)\` stops the scores growing with vector size, which would push softmax into a region with tiny gradients. A decoder also applies a **causal mask**, so a token cannot look at later ones. **Multi-head** attention runs several smaller attentions side by side so each can learn a different relation.`,
            },
            {
                title: "The transformer block",
                minutes: 11,
                keywords: "transformer architecture LLM large language model decoder encoder feed-forward",
                body: `A **transformer** is a stack of identical blocks. Each block has two parts:

- **Self-attention** moves information between tokens.
- A **feed-forward network** then processes each token on its own.

Both parts use normalisation and a residual connection:

\`\`\`python
x = x + attention(norm(x))
x = x + feed_forward(norm(x))
\`\`\`

Attention alone does not know word order, so the model also needs **position information**. The original transformer added position vectors to the inputs; many newer models rotate the queries and keys instead (RoPE).

An **encoder** such as BERT sees the whole text at once. A **decoder** such as GPT sees only earlier tokens, which lets it generate text. A **large language model (LLM)** is usually a decoder trained on a lot of text to predict the next token.`,
            },
            {
                title: "Generating text",
                keywords: "temperature top-p sampling KV cache decoding inference",
                minutes: 10,
                body: `The model outputs a probability for every token in its vocabulary. We pick one, append it and repeat.

- **Temperature** below 1 sharpens the distribution; above 1 flattens it. At 0 we always take the most likely token.
- **Top-p** keeps the smallest set of tokens whose probabilities add up to \`p\`, then samples from those.

A **KV cache** stores the keys and values of earlier tokens, so each step only computes the new one. It saves a lot of time and costs memory that grows with the length of the text. Compare settings in the [Model playground](/playground/model).`,
            },
        ],
        quiz: [
            { question: "Why are attention scores divided by √d_k?", options: ["To make them integers", "To keep softmax gradients healthy", "To hide future tokens", "To shorten the context"], answer: 1 },
            { question: "What does a causal mask prevent?", options: ["Attending to later tokens", "Overfitting", "Repeated tokens", "Long prompts"], answer: 0 },
            { question: "Lowering temperature makes output…", options: ["Longer", "More random", "More predictable", "Cheaper per token"], answer: 2 },
        ],
    },
    {
        slug: "prompting",
        title: "Prompting and Structured Output",
        topic: "Prompting",
        level: "Beginner",
        description: "Write prompts that behave like specifications and return data your code can trust.",
        tags: ["Prompts", "JSON"],
        lessons: [
            {
                title: "Prompts as specifications",
                minutes: 8,
                body: `A good prompt reads like a clear brief to a colleague who has no background. Say:

- the **task** and who the result is for
- the **context** the model cannot know
- the **format** you want back
- what to do when the answer is **not known**

Replace vague words with checks. "Keep it short" is weaker than "at most three sentences". Mark where user text starts and ends, so data is not mistaken for instructions.`,
            },
            {
                title: "Examples and reasoning",
                minutes: 9,
                body: `**Few-shot** prompting shows the model a handful of worked examples. Examples teach format and edge cases better than long rules do. Include a difficult case, and keep the labels varied so the model does not just copy the most common one.

For problems with several steps, asking the model to work through them before answering often helps. This is called **chain-of-thought** prompting. It costs extra tokens and time, so use it where it measurably improves results.`,
            },
            {
                title: "Structured output",
                minutes: 9,
                body: `When code reads the answer, ask for JSON that follows a schema, and use the provider's structured-output feature if there is one.

Valid JSON can still hold wrong values, so **validate** it like any outside input:

\`\`\`python
try:
    order = Order.model_validate_json(reply)
except ValidationError as error:
    ...  # retry once with the error message, then fail clearly
\`\`\`

Allow "unknown" in the schema. Without it, the model has to invent something for every missing field.`,
            },
        ],
        quiz: [
            { question: "What do few-shot examples teach best?", options: ["New facts after training", "Format and edge cases", "Faster inference", "A larger vocabulary"], answer: 1 },
            { question: "The reply is valid JSON. What should the code do next?", options: ["Trust it", "Convert it to XML", "Validate the values", "Lower top-p"], answer: 2 },
            { question: "Why allow \"unknown\" in a schema?", options: ["It avoids forcing invented values", "It saves tokens", "JSON requires it", "It speeds up parsing"], answer: 0 },
        ],
    },
    {
        slug: "rag",
        title: "Retrieval-Augmented Generation",
        topic: "RAG",
        level: "Intermediate",
        description: "Ground answers in your own documents: chunking, retrieval, reranking and evaluation.",
        tags: ["Embeddings", "Search", "RAG"],
        lessons: [
            {
                title: "Embeddings and vector search",
                keywords: "vector database cosine similarity HNSW semantic search",
                minutes: 10,
                body: `An **embedding** is a list of numbers that represents text so that similar meanings end up close together. **Cosine similarity** compares the direction of two vectors: 1 means the same direction, 0 means at right angles (nothing in common) and −1 means opposite.

To search, embed every document once, embed the query, and return the nearest vectors. With millions of vectors, an **approximate** index such as HNSW trades a little accuracy for a lot of speed.

Use the same embedding model for documents and queries. Vectors from different models cannot be compared.`,
            },
            {
                title: "The RAG pipeline and chunking",
                minutes: 11,
                body: `**Retrieval-augmented generation (RAG)** finds relevant text first, then asks the model to answer from it. The steps are load, chunk, embed, retrieve and generate.

**Chunking** is where many pipelines go wrong. Small chunks match precisely but lose context. Large chunks keep context but blur several topics into one vector. Start with a few hundred tokens, split on headings and paragraphs, and add a small overlap.

Tell the model to answer only from the given text, to cite it, and to say when the answer is not there.`,
            },
            {
                title: "Better retrieval and evaluation",
                minutes: 11,
                body: `Vector search can miss exact terms such as error codes and product names. **Hybrid search** combines it with keyword search (BM25). A **reranker** then rescores the top results with a slower, more accurate model.

Measure the two halves separately:

- **Retrieval**: is the right chunk in the top k? (recall@k)
- **Generation**: is the answer supported by the retrieved text? (faithfulness)

If retrieval missed the chunk, no prompt change can fix the answer. Write 30 to 50 real questions with known sources before tuning anything.`,
            },
        ],
        quiz: [
            { question: "Which search finds an exact error code most reliably?", options: ["Vector search only", "Keyword search (BM25)", "A higher temperature", "Larger chunks"], answer: 1 },
            { question: "The right chunk was never retrieved. What should you fix first?", options: ["The prompt", "The generator model", "Retrieval", "The output format"], answer: 2 },
            { question: "What is the downside of very large chunks?", options: ["They blur several topics into one vector", "They cannot be embedded", "They break JSON", "They need no overlap"], answer: 0 },
        ],
    },
    {
        slug: "fine-tuning",
        title: "Fine-Tuning with LoRA",
        topic: "Fine-tuning",
        level: "Advanced",
        description: "When to fine-tune, how LoRA works and how to prepare data that actually helps.",
        tags: ["LoRA", "Training"],
        lessons: [
            {
                title: "When to fine-tune",
                keywords: "fine-tuning finetuning",
                minutes: 8,
                body: `Try prompting first, then retrieval, then **fine-tuning**. Each step costs more to build and maintain.

Fine-tuning is good at teaching **behaviour**: a tone, a format, a narrow classification task, or making a small model match a larger one on one job. It is a poor way to add **facts** that change, because every update needs another training run and you cannot cite a source. Use retrieval for facts.`,
            },
            {
                title: "How LoRA works",
                minutes: 12,
                body: `Full fine-tuning updates every weight. **LoRA** freezes the original matrix \`W\` and learns a small correction made of two thin matrices:

\`\`\`python
output = x @ W + scale * (x @ A @ B)
\`\`\`

For a 4096 x 4096 matrix at rank 8, that is 65,536 trained numbers instead of about 16.8 million. The adapter is a small file you can swap or merge into the model.

**QLoRA** also stores the frozen weights in 4-bit form, so larger models fit on one GPU.`,
            },
            {
                title: "Preparing the dataset",
                minutes: 10,
                body: `Quality beats quantity. A few hundred careful examples often do more than thousands of noisy ones.

- Use the exact format the model will see in production.
- Remove duplicates and contradictory answers.
- Cover the hard cases, including when to refuse.
- Hold out an evaluation set **before** you start, with no overlap.

Always compare against the base model with a good prompt. If fine-tuning does not beat that, you have saved yourself a model to maintain.`,
            },
        ],
        quiz: [
            { question: "Which need suits fine-tuning best?", options: ["Facts that change weekly", "A consistent output style", "Citing sources", "Searching documents"], answer: 1 },
            { question: "What does LoRA train?", options: ["All weights", "Only the tokenizer", "Two small matrices per layer it adapts", "The embedding index"], answer: 2 },
            { question: "What is the right baseline for a fine-tuned model?", options: ["The base model with a good prompt", "A random model", "The training loss", "The largest model available"], answer: 0 },
        ],
    },
    {
        slug: "agents",
        title: "Building AI Agents",
        topic: "Agents",
        level: "Advanced",
        description: "Tool use, agent loops and the guardrails that keep them safe and affordable.",
        tags: ["Tools", "Agents", "Security"],
        lessons: [
            {
                title: "Tool calling",
                minutes: 9,
                body: `With **tool calling**, the model does not run anything itself. It returns a tool name and arguments, your code runs the tool, and the result goes back to the model.

Tool design is prompt design. Use a clear name, say when to use the tool, keep the parameters few, and return errors the model can act on: "No order 812. Order IDs have 6 digits" beats "Error 400".

Check the arguments as you would check any user input.`,
            },
            {
                title: "The agent loop",
                minutes: 10,
                body: `An **agent** is a model that calls tools in a loop until the task is done:

\`\`\`python
for step in range(MAX_STEPS):
    reply = model(messages, tools)
    if not reply.tool_calls:
        return reply.text
    messages += [reply, *run_tools(reply.tool_calls)]
raise StepLimitReached
\`\`\`

The step limit matters: without one, a confused agent can loop and spend money. If the steps are always the same, write a normal **workflow** instead. It is cheaper, faster and easier to test.`,
            },
            {
                title: "Agent safety",
                keywords: "prompt injection security guardrail",
                minutes: 11,
                body: `Text an agent reads can contain instructions. This is **prompt injection**, and no prompt fully prevents it. Limit what a tricked agent could do:

- Give it only the tools and permissions the task needs.
- Ask a person before anything irreversible, such as sending, paying or deleting.
- Run generated code in a sandbox.
- Do not combine private data, untrusted content and a way to send data out.

Log each step, so you can see why it did what it did.`,
            },
        ],
        quiz: [
            { question: "Who executes a tool call?", options: ["The model", "Your code", "The tokenizer", "The vector database"], answer: 1 },
            { question: "The steps never change. What should you build?", options: ["A multi-agent system", "A fine-tuned model", "A longer prompt", "A workflow"], answer: 3 },
            { question: "What is the best defence against prompt injection?", options: ["A firm system prompt", "Limiting permissions and confirming risky actions", "A lower temperature", "Hiding the prompt"], answer: 1 },
        ],
    },
    {
        slug: "llm-production",
        title: "LLMs in Production",
        topic: "Production",
        level: "Advanced",
        description: "Evaluate, serve and monitor LLM features without surprises in quality or cost.",
        tags: ["Evals", "Latency", "Cost"],
        lessons: [
            {
                title: "Evaluations",
                keywords: "evals evaluate evaluating evaluation LLM grader benchmark",
                minutes: 11,
                body: `Without **evals**, every prompt change is a guess. Build a set of real inputs with a way to grade each output:

- **Code checks** where possible: exact match, valid JSON, contains the right ID.
- **Model graders** for open-ended text, with a narrow yes/no question. Compare them with human labels before trusting them.
- **Human review** for a sample.

Run the set on each change, and add every production failure to it.`,
            },
            {
                title: "Latency and cost",
                minutes: 10,
                body: `Users feel **time to first token** most, so stream the answer. Total time then depends mostly on how many tokens are written.

Useful levers:

- Use the smallest model that passes your evals.
- Ask for shorter output.
- Cache the stable start of long prompts, if the provider supports it.
- Batch work that does not need an instant answer.

Look at the 95th percentile, not just the average. The average hides the slow requests people complain about.`,
            },
            {
                title: "Monitoring and rollout",
                minutes: 9,
                body: `Log the prompt version, model, token counts, latency and outcome for each request. Remove personal data before storing it.

Pin the model version, and treat a prompt or model change like a code change: run the evals, release to a small share of users, compare, then expand. Keep the old version ready to **roll back**.

Plan for failure as well. Set timeouts, retry with backoff, and decide what the user sees when the model is unavailable.`,
            },
        ],
        quiz: [
            { question: "What should you do before trusting a model as a grader?", options: ["Compare it with human labels", "Raise its temperature", "Fine-tune it", "Give it a 1–100 scale"], answer: 0 },
            { question: "What most improves how fast a chat answer feels?", options: ["Longer prompts", "Streaming", "A larger model", "More logging"], answer: 1 },
            { question: "Why watch the 95th percentile of latency?", options: ["It is always lower", "Providers bill by it", "Averages hide slow requests", "It measures quality"], answer: 2 },
        ],
    },
];
