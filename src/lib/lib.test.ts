import assert from "node:assert/strict";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { readBackup, writeBackup } from "./backup.ts";
import { CORPUS, prose } from "./content/corpus.ts";
import { COURSES } from "./content/generated/courses.ts";
import { LEGACY_LESSONS } from "./content/legacy-lessons.ts";
import { ContentError, parseCheck, parseLesson } from "./content/parse.ts";
import { courseQuestions } from "./content/questions.ts";
import { ROADMAP } from "./content/roadmap.ts";
import { EXAMPLE_NOTE, lessonTemplate } from "./content/templates.ts";
import { crumbs } from "./crumbs.ts";
import { gradedProgram, readResults } from "./exercise.ts";
import { activeCourses, minutesByDay, suggestCourse } from "./home.ts";
import { cosine, embed, encodeBpe, encodeWordPiece, generate, nextTokenDistribution, pca2d, search, trainBpe, trainNgram, wordPieceVocab } from "./ml.ts";
import { migrateLearner, migrateWorkspace } from "./migrate.ts";
import { isDue, reviewCard } from "./review.ts";
import { advance, dueIds, knownCards, knownQuestions, nextReview, startSession, untilDay } from "./review-session.ts";
import { searchCatalog, type SearchEntry } from "./search-catalog.ts";
import { tutorReply } from "./tutor.ts";
import { courseStatus, withCompletion, lessonPercent, dailyCounts, daysUntilRevision, levelFor, nodeState, streak, totalXp, weeklyMinutes, type Activity } from "./progress.ts";

const corpus = "the token model reads the token. the model writes the next token. tokens make the model work.";

test("BPE is lossless and more merges never give more tokens", () => {
    const merges = trainBpe(corpus, 40);
    const text = "the  token\nmodel 🙂 tokenises";
    assert.equal(encodeBpe(text, merges).join(""), text);
    assert.ok(encodeBpe(text, merges).length < encodeBpe(text, merges.slice(0, 5)).length);
    assert.deepEqual(encodeBpe("", merges), []);
});

test("WordPiece marks continuations and unknown words", () => {
    const vocab = wordPieceVocab(trainBpe(corpus, 40));
    assert.equal(encodeWordPiece("tokenx!", vocab).join("").replaceAll("##", ""), "tokenx!");
    assert.deepEqual(encodeWordPiece("日本", vocab), ["[UNK]"]);
});

test("sampling respects temperature, top-p and length", () => {
    const counts = new Map([["a", 6], ["b", 3], ["c", 1]]);
    assert.deepEqual(nextTokenDistribution(counts, 0, 1), [{ token: "a", p: 1 }]);
    assert.equal(nextTokenDistribution(counts, 1, 0.5).length, 1);
    assert.equal(nextTokenDistribution(counts, 1, 1).length, 3);
    assert.ok(nextTokenDistribution(counts, 0.2, 1)[0].p > nextTokenDistribution(counts, 2, 1)[0].p);
    const model = trainNgram(corpus, 3);
    const options = { temperature: 0, topP: 1, maxTokens: 6 };
    assert.equal(generate(model, "the next", options).text.split(" ")[0], "token.");
    assert.equal(generate(model, "unseen words", options).tokens, 6);
    assert.equal(generate(trainNgram("", 2), "x", options).tokens, 0);
});

test("embeddings, PCA and search", () => {
    const [a, b, c] = ["train a neural network", "training neural networks", "chocolate cake recipe"].map((t) => embed(t));
    assert.ok(Math.abs(cosine(a, a) - 1) < 1e-9);
    assert.ok(cosine(a, b) > cosine(a, c));
    const points = pca2d([a, b, c]);
    const distance = (i: number, j: number) => Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]);
    assert.ok(distance(0, 1) < distance(0, 2));
    assert.deepEqual(pca2d([a, a]), [[0, 0], [0, 0]]);
    const docs = [{ title: "Self-attention", body: "queries and keys" }, { title: "Cakes", body: "attention to detail" }];
    assert.equal(search("Explain attention", docs)[0].title, "Self-attention");
    assert.deepEqual(search("zebra", docs), []);
    assert.deepEqual(search("zebra crossing attention", docs), []);
});

test("progress rules", () => {
    const now = new Date(2026, 2, 11, 15).getTime();
    const at = (day: number): Activity => ({ at: new Date(2026, 2, day, 23, 30).getTime(), kind: "lesson", label: `d${day}`, minutes: 10 });
    assert.equal(streak([], now), 0);
    assert.equal(streak([at(10), at(9), at(7)], now), 2);
    assert.equal(streak([at(11), at(10)], now), 2);
    const days = dailyCounts([at(10)], now, 2);
    assert.equal(days.length, 11);
    assert.deepEqual(days.at(-2), { day: "2026-03-10", count: 1 });
    assert.deepEqual(weeklyMinutes([at(7), at(8), at(10)], now, 2).map((w) => w.minutes), [10, 20]);
    assert.equal(daysUntilRevision(at(10).at, now), 6);
    assert.equal(daysUntilRevision(at(1).at, now), -3);
    assert.equal(totalXp([at(1), at(1)]), 20);
    assert.deepEqual(levelFor(50), { level: 2, next: 200, percent: 0 });

    const course = { lessons: [{ slug: "a" }, { slug: "b" }] };
    const failed = { lessons: ["a", "b", "removed"], scores: [{ at: 1, score: 33 }], lastAt: 1 };
    assert.equal(courseStatus(course, undefined), "new");
    assert.equal(courseStatus(course, failed), "started");
    assert.equal(courseStatus(course, { ...failed, scores: [{ at: 1, score: 67 }] }), "completed");

    assert.equal(lessonPercent(course, failed), 100);
    const passed = withCompletion(course, { ...failed, scores: [{ at: 1, score: 67 }] });
    assert.equal(courseStatus({ lessons: [...course.lessons, { slug: "added later" }] }, passed), "completed");

    const nodes = [{ id: "a", requires: [] }, { id: "b", requires: ["a"], course: "x" }];
    assert.equal(nodeState(nodes[1], [], () => "new", nodes), "locked");
    assert.equal(nodeState(nodes[1], ["a"], () => "new", nodes), "available");
    assert.equal(nodeState(nodes[1], [], () => "completed", nodes), "done");
});

test("saves from before lessons had IDs are converted", () => {
    const old = { name: "Ada", solved: ["Arrays and shapes", "Never existed"], courses: { "python-for-ai": { lessons: [0, 2, 99], scores: [], lastAt: 5 } } };
    assert.deepEqual(migrateLearner(old), {
        name: "Ada",
        solved: ["python-for-ai/arrays-and-shapes"],
        courses: { "python-for-ai": { lessons: ["arrays-and-shapes", "generators-for-large-data"], scores: [], lastAt: 5 } },
    });
    const done = migrateLearner({ courses: { "python-for-ai": { lessons: [0, 1, 2], scores: [{ at: 3, score: 80 }], lastAt: 5 } } }) as { courses: Record<string, { completedAt?: number }> };
    assert.equal(done.courses["python-for-ai"].completedAt, 5);
    assert.deepEqual(migrateWorkspace({ files: [], drafts: { "Tool calling": "code" } }), { files: [], drafts: { "agents/tool-calling": "code" } });
    const slugs = Object.values(LEGACY_LESSONS).flat();
    assert.equal(new Set(slugs).size, slugs.length);
});

test("a damaged save keeps everything that can be read", () => {
    assert.deepEqual(migrateLearner(null), { courses: {}, solved: [] });
    assert.deepEqual(migrateWorkspace(null), { drafts: {} });
    const damaged = { name: "Ada", marked: null, solved: ["Tool calling", 7], courses: { agents: null, "python-for-ai": { lessons: [1], scores: [null, { at: 1, score: 50 }] } } };
    const saved = migrateLearner(damaged);
    assert.deepEqual(saved, {
        name: "Ada",
        solved: ["agents/tool-calling"],
        courses: {
            agents: { lessons: [], scores: [], lastAt: 0 },
            "python-for-ai": { lessons: ["vectorisation-and-broadcasting"], scores: [{ at: 1, score: 50 }], lastAt: 0 },
        },
    });
    assert.deepEqual(migrateLearner(saved), saved, "converting twice changes nothing");
    assert.deepEqual(migrateWorkspace({ files: null, cells: [], drafts: { "Tool calling": "code", "Self-attention": null } }), { cells: [], drafts: { "agents/tool-calling": "code" } });
});

test("review spaces right answers out and brings wrong ones back", () => {
    const day = (n: number) => new Date(2026, 2, n, 12).getTime();
    const first = reviewCard(undefined, true, day(1));
    assert.deepEqual(first, { box: 1, due: "2026-03-02" });
    assert.equal(isDue(first, day(1)), false);
    assert.equal(isDue(first, day(2)), true);
    assert.equal(reviewCard(first, true, day(1)), first);
    assert.deepEqual(reviewCard(first, true, day(2)), { box: 2, due: "2026-03-05" });
    assert.deepEqual(reviewCard({ box: 5, due: "2026-03-01" }, false, day(1)), { box: 2, due: "2026-03-01" });
});

test("a review session repeats missed questions and ignores removed ones", () => {
    const now = new Date(2026, 2, 28, 12).getTime();
    const known = knownQuestions([{ slug: "c", questions: ["a", "b", "later"] }]);
    const cards = knownCards({ "c/a": { box: 1, due: "2026-03-28" }, "c/b": { box: 0, due: "2026-03-01" }, "c/gone": { box: 0, due: "2026-03-01" }, "c/later": { box: 2, due: "2026-03-30" } }, known);
    assert.deepEqual(dueIds(cards, now), ["c/a", "c/b"]);
    assert.deepEqual(nextReview(cards, now), { due: "2026-03-30", count: 1 });
    assert.equal(nextReview({}, now), undefined);
    assert.equal(untilDay("2026-03-29", now), "tomorrow");
    assert.equal(untilDay("2026-03-30", now), "in 2 days");

    const start = startSession(["c/a", "c/b"], () => 0.99);
    assert.deepEqual(start.queue, ["c/a", "c/b"]);
    const end = [false, true, false, true].reduce(advance, start);
    assert.deepEqual(end, { queue: ["c/a", "c/b", "c/a", "c/a"], at: 4, total: 2, missed: ["c/a"] });
});

test("questions are collected once from lessons and the quiz", () => {
    const question = { question: "Why?", options: ["a", "b"], answer: 0, why: "Because." };
    const body = (q: string) => `Text.\n\n\`\`\`check\n${q}\n- [ ] a\n- [x] b\n> Because.\n\`\`\`\n\nMore.`;
    const lesson = { ...COURSES[0].lessons[0], slug: "one" };
    const found = courseQuestions({ ...COURSES[0], slug: "c", lessons: [{ ...lesson, body: `${body("Why?")}\n\n${body("How?")}` }], quiz: [question, { ...question, question: "When?" }] });
    assert.deepEqual(found.map((q) => [q.id, q.lesson, q.answer]), [["c/why", "one", 1], ["c/how", "one", 1], ["c/when", undefined, 0]]);
});

test("home finds what to study next", () => {
    const now = new Date(2026, 2, 11, 15).getTime();
    const at = (day: number) => ({ at: new Date(2026, 2, day, 23).getTime(), kind: "lesson" as const, label: "x", minutes: 10 });
    assert.deepEqual(minutesByDay([at(9), at(9), at(11), at(1)], now, 3).map((d) => d.minutes), [20, 0, 10]);
    const catalog = ["a", "b", "c", "d"].map((slug) => ({ slug, lessons: [{ slug: "x" }] }));
    const done = (lastAt: number) => ({ lessons: ["x"], scores: [{ at: 1, score: 100 }], lastAt });
    assert.equal(suggestCourse(catalog, {})?.slug, "a");
    assert.equal(suggestCourse(catalog, { a: done(1), c: done(2) })?.slug, "d");
    assert.equal(suggestCourse(catalog, { b: done(1), c: done(1), d: done(2) })?.slug, "a");
    assert.deepEqual(activeCourses(catalog, { a: { ...done(5), scores: [] }, b: done(9), c: { ...done(7), lessons: [] } }).map((c) => c.slug), ["c", "a"]);
});

test("search ranks titles first and needs every word", () => {
    const entries: SearchEntry[] = [
        { kind: "Pages", title: "Tokenizer", href: "/t" },
        { kind: "Courses", title: "Transformers and LLMs", href: "/c", words: "attention" },
        { kind: "Lessons", title: "Self-attention", href: "/l1", detail: "Transformers and LLMs" },
        { kind: "Lessons", title: "The KV cache", href: "/l2", detail: "Transformers and LLMs", words: "attention memory" },
    ];
    const hrefs = (q: string) => searchCatalog(q, entries).flatMap((g) => g.entries.map((e) => e.href));
    assert.deepEqual(hrefs("attention"), ["/l1", "/l2", "/c"]);
    assert.deepEqual(hrefs("transformer"), ["/c", "/l1", "/l2"]);
    assert.deepEqual(hrefs("kv ca"), ["/l2"]);
    assert.deepEqual(hrefs("attention zebra"), []);
    assert.deepEqual(hrefs("?"), []);
});

test("breadcrumbs use real titles", () => {
    const pages = [{ label: "Courses", href: "/courses" }, { label: "Labs", href: "/labs" }, { label: "RAG lab", href: "/labs/rag" }];
    const catalog = [{ slug: "rag", title: "Retrieval", lessons: [{ slug: "chunks", title: "Cutting text into chunks" }] }];
    const labels = (path: string) => crumbs(path, pages, catalog).map((c) => c.label);
    assert.deepEqual(labels("/courses/rag/chunks/"), ["Courses", "Retrieval", "Cutting text into chunks"]);
    assert.deepEqual(labels("/courses/rag/quiz"), ["Courses", "Retrieval", "Quiz"]);
    assert.deepEqual(labels("/labs/rag"), ["Labs", "RAG lab"]);
    assert.deepEqual(labels("/courses/in-progress"), ["Courses", "In progress"]);
    assert.deepEqual(labels("/"), []);
    assert.deepEqual(labels("/missing/page"), []);
});

test("mistakes in a lesson file are explained", () => {
    const good = lessonTemplate("Test");
    assert.equal(parseLesson("test", good).exercise.checks.length, 3);
    assert.deepEqual(parseLesson("test", `\uFEFF${good.replaceAll("\n", "\r\n")}`), parseLesson("test", good), "files saved on Windows");
    const broken: [from: string, to: string, message: RegExp][] = [
        ["minutes: 5", "minutes: ten", /whole number/],
        ["minutes: 5", "time: 5", /Unknown detail "time"/],
        ["# Hints", "# Hint", /Unknown section/],
        ["- [x]", "- [ ]", /no right answer/],
        ["// => 3000", "// 3000", /call \/\/ => expected/],
        ["- video |", "- film |", /each source/],
        ["```js starter", "```js start", /js starter/],
    ];
    for (const [from, to, message] of broken) assert.throws(() => parseLesson("test", good.replace(from, to)), (e) => e instanceof ContentError && message.test(e.message), to);
    /* A # inside code is a comment, not a section. */
    assert.match(parseLesson("test", good.replace("200 210", "# Exercise\n200 210")).body, /# Exercise/);
    assert.throws(() => parseCheck("Question?\n- [x] a\n- [ ] a\n> why"), /same option twice/);
});

test("every course is on the roadmap", () => {
    assert.deepEqual(new Set(ROADMAP.flatMap((n) => n.course ?? [])), new Set(COURSES.map((c) => c.slug)));
    ROADMAP.forEach((n, i) => n.requires.forEach((id) => assert.ok(ROADMAP.slice(0, i).some((m) => m.id === id), `${n.id} is listed before ${id}, which it requires`)));
});

test("no lesson still has text from the template", () => {
    for (const { title, body, references } of COURSES.flatMap((c) => c.lessons)) assert.ok(!body.includes(EXAMPLE_NOTE) && references.every((r) => !/example\.com|youtube\.com\/$/.test(r.url)), title);
});

test("every exercise is passed by its solution and failed by its starter", () => {
    for (const { title, exercise } of COURSES.flatMap((c) => c.lessons)) {
        const run = (code: string) => readResults(runInNewContext(gradedProgram(code, exercise.checks)));
        assert.deepEqual(run(exercise.solution).filter((r) => !r.pass), [], title);
        assert.ok(run(exercise.starter).some((r) => !r.pass), `${title}: the starter already passes`);
    }
});

test("a backup is read back whole, and a damaged one is refused", () => {
    const store = (initial: object) => ({ initial, version: 1, migrate: migrateLearner });
    const info = {
        "aios-learner": store({ name: "", courses: {}, activities: [], goal: 15, extra: [], setName: () => {} }),
        "aios-workspace": store({ projects: [], drafts: {} }),
    };
    const file = (learner: object, workspace: object = {}, version = 1) =>
        writeBackup({ "aios-learner": { state: learner, version }, "aios-workspace": { state: workspace, version: 1 } }, new Date(0));

    const { data } = readBackup(file({ name: "Sam", extra: ["kept"], setName: "not a function", other: 1 }), info);
    assert.deepEqual(data["aios-learner"], { name: "Sam", courses: {}, activities: [], goal: 15, extra: ["kept"] });
    assert.deepEqual(readBackup(file({ courses: { rag: { lessons: [0], scores: [], lastAt: 5 } } }, {}, 0), info).data["aios-learner"].courses, {
        rag: { lessons: [LEGACY_LESSONS.rag[0]], scores: [], lastAt: 5 },
    });

    const project = { id: "1", title: "P", description: "", type: "Production", status: "Idea", tags: [], link: "javascript:alert(1)" };
    for (const [bad, message] of [
        ["{", /not a JSON file/],
        ["{}", /not exported from this app/],
        [file({}, {}, 2), /newer version/],
        [file({ goal: "15" }), /"goal"/],
        [file({ extra: "text" }), /"extra"/],
        [file({ courses: { rag: { lessons: 3 } } }), /damaged/],
        [file({}, { projects: [project] }), /"projects\.0\.link"/],
    ] as const) assert.throws(() => readBackup(bad, info), message);
});

test("the course search answers, offers choices and handles typos", () => {
    assert.equal(tutorReply("Explain attention", {}).from?.href, "/courses/transformers/self-attention");
    assert.match(tutorReply("quiz me on RAG", {}).quiz!.course, /^rag$/);
    assert.ok(tutorReply("atention", {}).more?.links.some((l) => l.title === "Self-attention"));
    assert.equal(tutorReply("study next", {}).more?.links[0].href, `/courses/${COURSES[0].slug}/${COURSES[0].lessons[0].slug}`);
});

test("questions, widgets and callouts stay out of the search answers and the corpus", () => {
    const code = "```python\n## a comment\nx = 1\n```";
    const lesson = `Text.\n\n\`\`\`check\nWhat?\n- [x] A\n- [ ] B\n> Why.\n\`\`\`\n\n\`\`\`widget softmax\n\`\`\`\n\n> [!NOTE]\n> A callout.\n> More.\n\n> A quote.\n\n${code}`;
    assert.equal(prose(lesson), `Text.\n\n> A quote.\n\n${code}`);
    assert.doesNotMatch(CORPUS, /\[!|\[x\]|```/);
});
