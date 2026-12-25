import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";

const BASE = "http://localhost:8080/ai-engineering-os";
const TOTAL = { courses: 21, lessons: 71, stops: 24 }; // update with each content change
const ROUTES = ["", "roadmap", "courses", "courses/rag", "courses/maths-for-ai", "courses/context-and-mcp", "courses/running-models", "courses/agents-at-work", "courses/ai-security", "courses/voice-ai", "courses/search-in-depth", "courses/reasoning-and-vision", "courses/autograd-from-scratch", "courses/evals-in-practice", "courses/how-llms-are-trained", "courses/image-generation", "courses/transformers", "courses/agents", "courses/in-progress", "courses/completed", "ai-tutor", "labs", "labs/code", "labs/notebook", "labs/rag", "labs/fine-tuning", "playground", "playground/model", "playground/embedding", "playground/tokenizer", "projects", "research", "interview", "analytics", "profile", "settings"];
const MINE = ROUTES.filter((r) => !["labs/rag", "labs/fine-tuning", "settings"].includes(r));
mkdirSync("shots", { recursive: true });

const failures = [];
const check = (name, ok, detail = "") => {
    console.log(`${ok ? "PASS" : "FAIL"} ${name} ${ok ? "" : detail}`);
    if (!ok) failures.push(name);
};

const browser = await chromium.launch();

async function open(options = {}) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce", ...options });
    const page = await context.newPage();
    const errors = [];
    page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("dialog", (d) => d.accept());
    page.setDefaultTimeout(8000);
    const go = async (route) => {
        await page.goto(`${BASE}/${route ? `${route}/` : ""}`, { waitUntil: "networkidle" });
        await page.waitForTimeout(400);
    };
    return { context, page, errors, go };
}

async function step(name, fn) {
    try {
        await fn();
        check(name, true);
    } catch (error) {
        check(name, false, String(error).split("\n").slice(0, 4).join(" | "));
    }
}
const expect = (value, message) => {
    if (!value) throw new Error(message);
};

/* One learner goes through every feature; the state then feeds the screenshots. */
const { context, page, errors, go } = await open();
const text = (s) => page.getByText(s, { exact: false }).first().waitFor();
const click = (name, exact = false) => page.getByRole("button", { name, exact }).first().click();

await step("empty states for a new learner", async () => {
    await go(""); await text("Suggested next course"); await text(`of ${TOTAL.lessons}`); await text("Start a course to see these.");
    await go("courses/in-progress"); await text("No Active Courses");
    await go("courses/completed"); await text("No Completed Courses");
    await go("analytics"); await text("Nothing to chart yet");
});
await step("course search and filter", async () => {
    await go("courses");
    await page.getByLabel("Search courses").fill("lora");
    expect((await page.locator("main a[href*='/courses/']").count()) === 1, "one result expected");
    await page.getByLabel("Search courses").fill("zzz"); await text("No courses match");
});
await step("finish a course", async () => {
    await go("courses/python-for-ai");
    await click("Finish and continue");
    await go("courses/in-progress"); await text("Vectorisation and broadcasting");
    await go("courses/python-for-ai");
    await page.getByRole("button", { name: "Vectorisation and broadcasting" }).click(); await click("Finish and continue"); await click("Finish and continue");
    await page.getByLabel("(10, 64)").check(); await page.getByLabel("(4, 3) and (4,)").check(); await page.getByLabel("Random access").check(); await page.getByLabel("reshape").check(); await page.getByLabel("Same as a").check(); await page.getByLabel("It starts again").check();
    await click("Check answers"); await text("You scored 0%"); await text("Averaging over axis 1 removes");
    await click("Try again");
    await page.getByLabel("(8, 64)").check(); await page.getByLabel("(4, 3) and (4, 1)").check(); await page.getByLabel("Memory use stays flat").check(); await page.getByLabel("transpose").check(); await page.getByLabel("A 3 by 3 grid").check(); await page.getByLabel("The second loop sees nothing").check();
    await click("Check answers"); await text("You scored 100%");
});
await step("the sidebar works by keyboard and when collapsed", async () => {
    await go(""); const toggle = page.locator("aside button[aria-expanded]").first();
    await toggle.focus(); await page.keyboard.press("Enter"); expect((await toggle.getAttribute("aria-expanded")) === "true", "opens with Enter");
    await page.getByRole("button", { name: "Collapse sidebar" }).click(); await page.waitForTimeout(400);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    for (const x of violations) console.log(`AXE collapsed ${x.id} x${x.nodes.length}: ${x.nodes[0].html.slice(0, 200)}`);
    await page.getByRole("button", { name: "Expand sidebar" }).click();
});
await step("new projects, questions and papers show up", async () => {
    await go("projects"); await text("Your own MCP server"); await text("Serve and measure an open model"); await page.screenshot({ path: "shots/projects-all.png", fullPage: true });
    await go("research"); await page.getByLabel("Search papers").fill("vLLM"); await text("Efficient Memory Management");
});
await step("the new courses work", async () => {
    await go("courses"); for (const t of ["Maths for AI Engineers", "Context Engineering and MCP", "Running Models Yourself", "Reasoning and Vision Models"]) await text(t);
    await go("courses/context-and-mcp"); await page.getByRole("button", { name: "Model Context Protocol" }).first().click();
    await text("tools/list"); await text("Context And MCP"); await go("courses/reasoning-and-vision"); await page.getByRole("button", { name: "Choosing a model" }).first().click(); await text("0.045"); expect((await page.locator("main ol li").count()) === 4, "numbered list"); await page.screenshot({ path: "shots/choose-lesson.png", fullPage: true });
    await go("roadmap"); await page.getByRole("button", { name: /^Context & MCP/ }).waitFor(); await page.getByRole("button", { name: /^Running models/ }).waitFor();
});
await step("the new lessons and exercises work", async () => {
    /* A separate learner, so that the points do not change the later checks. */
    const { page, errors, go } = await open();
    const text = (t) => page.getByText(t, { exact: false }).first().waitFor();
    const click = (name) => page.getByRole("button", { name }).first().click();
    const { EXERCISES } = await import("../src/lib/content/exercises.ts");
    for (const [route, title, phrase] of [
        ["transformers", "When tokens cause trouble", "glitch tokens"],
        ["agents", "When to build an agent", "46,500"],
        ["how-llms-are-trained", "Pretraining on the web", "500,000 hours"],
        ["how-llms-are-trained", "From base model to assistant", "<|im_start|>user"],
        ["how-llms-are-trained", "Learning from rewards", "reward hacking"],
        ["image-generation", "Matching pictures and words", "contrastive learning"],
        ["image-generation", "From noise to image", "48 times"],
        ["image-generation", "Steering with a prompt", "guided = without"],
        ["evals-in-practice", "Testing agents", "that the test has a hole"],
        ["evals-in-practice", "Once or every time", "at_least_one = 1"],
        ["context-and-mcp", "Agent skills", "name: monthly-report"],
        ["llm-production", "Prompt caching", "36,350"],
        ["agents", "Designing tools for agents", "55,000 tokens"],
        ["agents-at-work", "Working with coding agents", "244 changed lines"],
        ["agents-at-work", "Agents that use a computer", "OSWorld 2.0"],
        ["agents-at-work", "Several agents together", "170,000 tokens"],
        ["ai-security", "Threat modelling an LLM app", "EchoLeak"],
        ["ai-security", "Limiting the damage of prompt injection", "CaMeL"],
        ["ai-security", "Testing your own defences", "TEST-SECRET-41"],
        ["voice-ai", "From sound to text", "480,000 samples"],
        ["voice-ai", "From text to speech", "Tacotron 2"],
        ["voice-ai", "Building a voice agent", "11 words"],
        ["search-in-depth", "Approximate nearest neighbours", "125 times fewer"],
        ["search-in-depth", "Smaller vectors and rescoring", "40.96 GB"],
        ["search-in-depth", "Measuring search quality", "0.654 to 0.735"],
    ]) {
        await go(`courses/${route}`); await click(title); await text(phrase);
        await click("Check code"); await page.getByText(/[0-3] of [34] checks passed/).waitFor();
        await page.getByLabel("Your code").fill(EXERCISES[title].solution); await click("Check code"); await text("All checks passed. Well done!");
        await page.screenshot({ path: `shots/lesson-${title.replaceAll(" ", "-")}.png`, fullPage: true });
        const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
        for (const x of violations) console.log(`AXE lesson ${x.id} x${x.nodes.length}: ${x.nodes[0].html.slice(0, 200)}`);
    }
    for (const [question, title] of [["why can't models count letters?", "When tokens cause trouble"], ["how is ChatGPT trained?", "Pretraining on the web"], ["what is RLHF?", "Learning from rewards"], ["how does diffusion work?", "From noise to image"], ["how do I test an agent?", "Testing agents"], ["what is pass^k?", "Once or every time"], ["what is a SKILL.md file?", "Agent skills"], ["how does prompt caching work?", "Prompt caching"], ["how do I design tools for an agent?", "Designing tools for agents"], ["what is word error rate?", "From sound to text"], ["what do nprobe and efSearch change?", "Approximate nearest neighbours"], ["what is red teaming?", "Testing your own defences"], ["should I build an agent or a workflow?", "When to build an agent"]]) {
        await go("ai-tutor"); await page.getByLabel("Your message").fill(question); await page.keyboard.press("Enter");
        await page.getByRole("log").getByText(title, { exact: true }).first().waitFor({ timeout: 3000 }).catch(async () => { throw new Error(`${question} -> ${(await page.getByRole("log").innerText()).slice(-300)}`); });
    }
    expect(errors.length === 0, errors.join(" || "));
});
await step("lessons list their sources", async () => {
    await go("courses/rag"); await page.getByRole("button", { name: "The RAG pipeline and chunking" }).click();
    await text("What the research shows"); const links = page.getByRole("region", { name: "Learn more" }).getByRole("link");
    expect((await links.count()) === 3, "three sources"); expect((await links.first().getAttribute("href")).includes("&t=353s"), "video starts at the right moment");
    await links.first().scrollIntoViewIfNeeded(); await page.screenshot({ path: "shots/learn-more.png" });
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    for (const x of violations) console.log(`AXE sources ${x.id} x${x.nodes.length}: ${x.nodes[0].html.slice(0, 200)}`);
});
await step("exercises check code, keep drafts and show the solution", async () => {
    await go("courses/rag"); await page.getByRole("button", { name: "The RAG pipeline and chunking" }).click();
    const editor = page.getByLabel("Your code");
    await click("Check code"); await text("0 of 5 checks passed.");
    await editor.fill("function chunk( {"); await click("Check code"); await page.getByText("SyntaxError").first().waitFor();
    await editor.fill("while (true) {}"); await click("Check code"); await text("Stopped after 3 seconds.");
    const good = "function chunk(words, size, overlap) {\n  for (let i = 0; i < 200; i++) console.log(i);\n  const out = [];\n  for (let s = 0; s < words.length; s += size - overlap) {\n    out.push(words.slice(s, s + size));\n    if (s + size >= words.length) break;\n  }\n  return out;\n}";
    await editor.fill(good); await click("Check code"); await text("All checks passed. Well done!"); await page.getByText("Solved", { exact: true }).waitFor();
    await page.reload(); await page.getByRole("button", { name: "The RAG pipeline and chunking" }).click();
    expect((await page.getByLabel("Your code").inputValue()) === good, "draft survives a reload"); await page.getByText("Solved", { exact: true }).waitFor();
    await click("Show solution"); await page.getByText("chunks.push").waitFor();
    await click("Start over"); expect((await page.getByLabel("Your code").inputValue()).includes("How far"), "start over restores the starter");
    await go(""); await text("Solved: The RAG pipeline and chunking");
});
await step("profile name reaches the certificate", async () => {
    await go("profile"); await click("Add your name");
    await page.getByLabel("Your name").fill("Test Learner"); await click("Save", true); await text("Test Learner");
    await go("courses/completed"); await text("Mastery 100%"); await click("Certificate"); await page.getByRole("dialog").getByText("Test Learner").waitFor();
    await page.screenshot({ path: "shots/dialog-certificate.png" });
    await page.keyboard.press("Escape"); await page.getByRole("dialog").waitFor({ state: "detached" });
});
await step("the 3D path follows the learner", async () => {
    await go("roadmap"); const path = page.getByRole("region", { name: "Your learning path" }); const scene = path.locator(".path-scene");
    await page.waitForTimeout(1500); await path.screenshot({ path: "shots/path-start.png" });
    await path.getByText(new RegExp(`Stop \\d+ of ${TOTAL.stops}`)).waitFor(); const before = await path.innerText();
    await path.getByRole("button", { name: "Next topic" }).click(); await page.waitForTimeout(500); await path.screenshot({ path: "shots/path-moving.png" });
    for (let i = 0; i < 4; i++) await path.getByRole("button", { name: "Next topic" }).click();
    await page.waitForTimeout(1500); await path.screenshot({ path: "shots/path-far.png" });
    console.log("  under RAG:", await scene.getByText("RAG", { exact: true }).evaluate((e) => { const b = e.getBoundingClientRect(); const h = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return JSON.stringify([b.x, b.y, b.width, b.height].map(Math.round)) + " " + h?.outerHTML.slice(0, 160); }));
    await scene.getByText("RAG", { exact: true }).click(); await path.getByText(`Stop 11 of ${TOTAL.stops}`).waitFor(); await page.waitForTimeout(1500); await path.screenshot({ path: "shots/path-clicked.png" });
    await path.getByRole("button", { name: "Back to where I am" }).click(); await page.waitForTimeout(1300); expect((await path.innerText()) === before, "back to the start");
    await page.evaluate(() => document.documentElement.classList.replace("dark", "light")); await page.waitForTimeout(400); await path.screenshot({ path: "shots/path-light.png" });
    const phone = await open({ viewport: { width: 375, height: 812 }, reducedMotion: "reduce" }); await phone.go("roadmap");
    await phone.page.getByRole("region", { name: "Your learning path" }).screenshot({ path: "shots/path-phone.png" });
    expect((await phone.page.locator(".path-cube").evaluate((e) => getComputedStyle(e).animationName)) === "none", "no animation with reduced motion");
});
await step("roadmap unlocks topics", async () => {
    await go("roadmap");
    await page.getByRole("button", { name: /Machine learning basics Locked/ }).waitFor();
    await page.getByRole("button", { name: /^Maths essentials/ }).click(); await click("I already know this");
    await page.getByRole("button", { name: /Machine learning basics Available/ }).waitFor(); await text(`2 of ${TOTAL.stops} done`);
});
await step("tutor explains, quizzes and finds weak areas", async () => {
    await go("ai-tutor");
    await click("Explain attention"); await page.getByRole("log").getByText("Self-attention").first().waitFor();
    await click("How does LoRA work?"); await page.getByRole("log").getByText("How LoRA works").waitFor();
    await click("Quiz me on RAG"); await page.getByRole("log").getByText("Reply with a letter.").waitFor();
    await page.getByLabel("Your message").fill("b"); await page.keyboard.press("Enter"); await page.getByRole("log").getByText(/Correct!|Not quite/).waitFor();
    await click("What are my weak areas?"); await page.getByRole("log").getByText("Your mastery so far").waitFor();
    await page.getByLabel("Your message").fill("zebra crossing"); await page.keyboard.press("Enter"); await page.getByRole("log").getByText("I couldn't find that").waitFor();
    await page.getByLabel("Your message").fill("quiz me on gardening"); await page.keyboard.press("Enter"); await page.getByRole("log").getByText("I don't have a quiz on that").waitFor();
});
await step("Code Lab runs, reports errors and stops endless loops", async () => {
    await go("labs/code"); await click("Run", true); await text("temperature 0.5");
    const editor = page.getByLabel("Code in softmax.js");
    await editor.fill("nope()"); await editor.press("Control+Enter"); await text("ReferenceError");
    await editor.fill("while (true) {}"); await click("Run", true); await page.getByText("Stopped after 3 seconds").waitFor();
    await editor.fill("await0 = 1; console.log(typeof document, typeof localStorage)"); await click("Run", true); await text("undefined undefined");
    await click("New file"); await page.getByLabel("Code in untitled-1.js").fill("[1,2].map((x) => x * 2)"); await click("Run", true); await text("→ [2,4]");
});
await step("Notebook shares variables, reorders and restarts", async () => {
    await go("labs/notebook"); await click("Run all"); await text("same direction: 1"); await text("→ 0");
    await click("Move cell 3 up"); await page.getByLabel("Code cell 2 source").filter({ hasText: "same direction" }).waitFor();
    await click("Move cell 2 down"); await click("Restart");
    await page.getByLabel("Code cell 3 source").press("Shift+Enter"); await text("cosine is not defined");
    await click("Add text"); await page.getByLabel("Text cell 4 source").fill("**bold** <img src=x onerror=alert(1)>"); await page.getByLabel("Text cell 4 source").press("Shift+Enter");
    await page.locator("strong", { hasText: "bold" }).waitFor(); expect((await page.locator("main img").count()) === 0, "HTML must stay text");
    await click("Delete cell 4"); await click("Run all"); await text("same direction: 1");
});
await step("Model playground generates", async () => {
    await go("playground/model"); await click("Generate"); await page.getByText(/40 tokens · /).nth(2).waitFor();
});
await step("Embedding playground compares", async () => {
    await go("playground/embedding");
    const cell = async (r, c) => Number(await page.locator("tbody tr").nth(r).locator("td").nth(c).innerText());
    expect((await cell(0, 0)) === 1, "self similarity"); expect((await cell(0, 1)) > (await cell(0, 3)), "related beats unrelated");
    console.log("  car/automobile similarity:", await cell(5, 6));
    await page.getByLabel("Sentences, one per line").fill(""); await text("Cosine similarity");
});
await step("Tokenizer switches", async () => {
    await go("playground/tokenizer");
    const count = async () => Number((await page.getByRole("status").innerText()).match(/^(\d+) tokens/)[1]);
    const bpe = await count(); await click("Characters"); const chars = await count(); await click("Bytes"); const bytes = await count(); await click("WordPiece"); await page.getByText("##", { exact: false }).nth(1).waitFor();
    console.log("  bpe/chars/bytes", bpe, chars, bytes); expect(bpe < chars && chars < bytes, "token counts");
});
await step("Projects validate, add, ship and delete", async () => {
    await go("projects"); await click("New project"); await click("Add project"); await text("Give the project a title.");
    await page.getByLabel("Title").fill("My agent"); await page.getByLabel(/^Link/).fill("javascript:alert(1)"); await click("Add project"); await text("Enter a full link");
    await page.getByLabel(/^Link/).fill("https://example.com"); await page.getByLabel(/^Tags/).fill("Agents, , Agents"); await click("Add project");
    await page.getByLabel("Status of My agent").selectOption("Shipped"); await page.reload(); await page.getByText("My agent").waitFor();
    expect((await page.getByLabel("Status of My agent").inputValue()) === "Shipped", "status persists");
    await click("Start Tiny language model"); await click("Steps · 0 of 7");
    await page.getByLabel(/Prepare the text/).check(); await page.getByLabel(/Build a baseline/).check();
    await page.screenshot({ path: "shots/dialog-guide.png" });
    const { violations } = await new AxeBuilder({ page }).include("[role=dialog]").withTags(["wcag2a", "wcag2aa"]).analyze();
    for (const x of violations) console.log(`AXE dialog ${x.id} x${x.nodes.length}: ${x.nodes[0].html.slice(0, 200)} ${x.nodes[0].any[0]?.message ?? ""}`);
    await page.keyboard.press("Escape"); await page.reload(); await text("Steps · 2 of 7");
    expect((await page.getByLabel("Status of Tiny language model").inputValue()) === "Building", "ticking a step starts the project");
    expect((await page.getByRole("button", { name: "Start Tiny language model" }).count()) === 0, "a started guide is not offered again");
    await click("Start Semantic search"); await click("Delete Semantic search over your notes"); await page.getByRole("button", { name: "Start Semantic search over your notes" }).waitFor();
});
await step("Research search and detail", async () => {
    await go("research"); await page.getByLabel("Search papers").fill("vaswani"); await text("Removing recurrence");
    expect((await page.getByRole("link", { name: /arXiv/ }).getAttribute("href")) === "https://arxiv.org/abs/1706.03762", "arXiv link");
});
await step("Interview answers and mock mode", async () => {
    await go("interview"); await click("Show answer"); await text("Subtract the maximum first"); await click("Mark as practised"); await text("1 of 50 questions practised");
    await click("Mock interview"); await page.getByRole("timer").getByText(/2:5\d/).waitFor();
    for (let i = 0; i < 4; i++) await click("Next question");
    await text("Question 5 of 5"); await click("Finish"); await text("1 of 50");
});
await step("Analytics and Profile reflect the activity", async () => {
    await go("analytics"); await text("Day streak"); expect((await page.locator(".recharts-surface").count()) >= 3, "three charts");
    await go("profile"); await text("Shipped: My agent"); await text("Level 2"); expect((await page.getByText("Earned", { exact: true }).count()) >= 5, "badges");
    await go("labs"); await text("Code Lab");
    await go(""); await text("In 7 days"); await text("Shipped: My agent"); expect((await page.getByText(`of ${TOTAL.courses}`).count()) === 1, "courses total");
});
check("no console errors in the journeys", errors.length === 0, [...new Set(errors)].join(" || ").slice(0, 1500));
const state = await context.storageState();

/* Every page in light, dark and mobile, with overflow and accessibility checks. */
await Promise.all(
    [["light", {}], ["dark", { colorScheme: "dark" }], ["mobile", { viewport: { width: 375, height: 812 } }]].map(async ([mode, options]) => {
        const view = await open({ storageState: state, ...options });
        await view.page.addInitScript((theme) => localStorage.setItem("theme", theme), mode === "dark" ? "dark" : "light");
        for (const route of ROUTES) {
            await view.go(route);
            const wide = await view.page.evaluate(() => {
                const main = document.querySelector("main");
                return Math.max(main.scrollWidth - main.clientWidth, document.documentElement.scrollWidth - innerWidth);
            });
            check(`${mode} /${route} fits`, wide <= 0, `${wide}px too wide`);
            if (MINE.includes(route)) {
                const { violations } = await new AxeBuilder({ page: view.page }).withTags(["wcag2a", "wcag2aa"]).analyze();
                for (const v of violations) console.log(`AXE ${mode} /${route} ${v.id} (${v.impact}) x${v.nodes.length}: ${v.nodes[0].html.slice(0, 160)} ${v.nodes[0].any[0]?.message ?? ""}`);
            }
            await view.page.screenshot({ path: `shots/${mode}-${route.replaceAll("/", "_") || "home"}.png` });
        }
        check(`${mode} pages have no console errors`, view.errors.length === 0, [...new Set(view.errors)].join(" || ").slice(0, 1500));
    })
);

await browser.close();
console.log(failures.length ? `\n${failures.length} FAILED:\n${failures.join("\n")}` : "\nALL PASSED");
process.exit(failures.length ? 1 : 0);
