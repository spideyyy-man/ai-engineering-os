import { prose } from "./content/corpus.ts";
import { COURSES } from "./content/generated/courses.ts";
import { QUESTIONS } from "./content/generated/interview.ts";
import { PAPERS } from "./content/generated/papers.ts";
import { slugify, split } from "./content/parse.ts";
import type { QuizQuestion } from "./content/types.ts";
import { contentWords, rank, search } from "./ml.ts";
import { courseStatus, mastery, nextLesson, type CourseProgress } from "./progress.ts";

export interface Passage {
    title: string;
    /** Where it comes from, such as the course. */
    source: string;
    href: string;
}

export interface TutorReply {
    /** Markdown */
    text: string;
    /** The passage the text was taken from. */
    from?: Passage;
    more?: { heading: string; links: Passage[] };
    quiz?: { course: string; question: QuizQuestion };
}

/** Words in a question that say nothing about its topic. */
const FILLER = /\b(works?|should|would|could|need|used?|using|good|best|we|our|us|there|if|so|some|any|show|give|define|definition|meaning|difference|different|compare|models?|llms?)\b/gi;
const EXCERPT = 700;
/** The best match must beat the second by this much before it is given as the answer. */
const CLEAR_LEAD = 1.15;

/** One document for each section of a lesson, so that an answer links to the right place in it. */
const LESSON_DOCS = COURSES.flatMap((c) =>
    c.lessons.flatMap((l) =>
        split(prose(l.body), "##").filter((s) => s.text).map(({ heading, text }) => ({
            title: l.title,
            keywords: heading || l.keywords,
            heading,
            body: text,
            source: c.title,
            page: `/courses/${c.slug}/${l.slug}`,
            href: `/courses/${c.slug}/${l.slug}${heading && `#${slugify(heading)}`}`,
        }))
    )
);

const DOCS = [
    ...LESSON_DOCS,
    ...QUESTIONS.map((q) => ({ title: q.question, keywords: q.keywords, heading: "", body: prose(q.answer), source: "Interview question", page: `/interview#${q.id}`, href: `/interview#${q.id}` })),
    ...PAPERS.map((p) => ({ title: p.title, keywords: p.keywords, heading: "", body: `${p.summary}\n\n${p.takeaway}`, source: `Paper, ${p.year}`, page: `/research#${p.id}`, href: `/research#${p.id}` })),
];

const COURSE_DOCS = COURSES.map((course) => ({
    title: `${course.title} ${course.topic} ${course.tags.join(" ")}`,
    body: course.lessons.map((l) => `${l.title} ${l.body}`).join(" "),
    course,
}));

const passage = ({ title, source, href }: Passage): Passage => ({ title, source, href });

/** Whole paragraphs from the start, never cut inside a code block. */
function excerpt(text: string) {
    let out = "";
    for (const block of text.split("\n\n")) {
        const openFence = (out.match(/^```/gm)?.length ?? 0) % 2 === 1;
        if (out && !openFence && out.length + block.length > EXCERPT) break;
        out += `${out && "\n\n"}${block}`;
    }
    return out;
}

function studyNext(progress: Record<string, CourseProgress>): TutorReply {
    const link = (c: (typeof COURSES)[number]): Passage => {
        const lesson = nextLesson(c, progress[c.slug]);
        return lesson
            ? { title: lesson.title, source: c.title, href: `/courses/${c.slug}/${lesson.slug}` }
            : { title: `${c.topic} quiz`, source: c.title, href: `/courses/${c.slug}/quiz` };
    };
    const started = COURSES.filter((c) => progress[c.slug]).map((course) => ({ course, score: mastery(course, progress[course.slug]) })).sort((a, b) => a.score - b.score);
    const open = started.filter(({ course }) => courseStatus(course, progress[course.slug]) === "started");
    const fresh = COURSES.find((c) => !progress[c.slug]);
    if (!started.length) return { text: "You have not finished a lesson yet. This is the first one on the roadmap.", more: { heading: "Start here", links: [link(COURSES[0])] } };
    const next = open.length ? open.map(({ course }) => link(course)) : fresh ? [link(fresh)] : [];
    return {
        text: `Your mastery so far, lowest first:\n\n${started.map(({ course, score }) => `- **${course.topic}**: ${score}%`).join("\n")}`,
        more: { heading: "Study next", links: [...next, { title: "Review", source: "Questions that are due again", href: "/review" }] },
    };
}

/** Letters to add, remove or change to turn one word into the other. */
function edits(a: string, b: string) {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        const next = [i];
        for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        row = next;
    }
    return row[b.length];
}

/**
 * Answers from the app's own lessons, papers and interview answers. There is no language model here:
 * it finds the best matching passage, and says so when several fit or none does.
 */
export function tutorReply(message: string, progress: Record<string, CourseProgress>, random = Math.random): TutorReply {
    if (/\b(weak|(study|learn|do) next|what next)\b/i.test(message)) return studyNext(progress);
    if (/\b(quiz|test) me\b/i.test(message)) {
        const topic = message.replace(/\b(quiz|test) me\b/i, "");
        const found = search(topic, COURSE_DOCS)[0]?.course;
        if (!found && contentWords(topic).length) {
            return { text: `There is no quiz on that. You can ask for one on: ${COURSES.map((c) => c.topic).join(", ")}.` };
        }
        const course = found ?? COURSES[Math.floor(random() * COURSES.length)];
        return { text: `A question from **${course.title}**.`, quiz: { course: course.slug, question: course.quiz[Math.floor(random() * course.quiz.length)] } };
    }

    const short = message.replace(FILLER, " ");
    const topic = contentWords(short).length ? short : message;
    /* The best section of each page. */
    const matches = rank(topic, DOCS).filter((m, i, all) => all.findIndex((other) => other.doc.page === m.doc.page) === i);
    if (!matches.length) {
        /* Swaps each unknown word for the nearest title word, at most two letters away. */
        const known = [...new Set(DOCS.flatMap((d) => contentWords(`${d.title} ${d.keywords ?? ""}`)))];
        const respelled = contentWords(topic).flatMap((word) => {
            const limit = word.length < 5 ? 0 : word.length < 8 ? 1 : 2;
            const [best] = known.map((k) => ({ word: k, edits: edits(word, k) })).sort((x, y) => x.edits - y.edits);
            return best.edits <= limit ? best.word : [];
        });
        const close = respelled.length > contentWords(topic).length / 2
            ? rank(respelled.join(" "), DOCS).filter((m, i, all) => all.findIndex((other) => other.doc.page === m.doc.page) === i).slice(0, 4)
            : [];
        return {
            text: "Nothing in the lessons, papers or interview answers matches that. Try fewer words, or the name of one idea.",
            ...(close.length > 0 && { more: { heading: "Did you mean", links: close.map(({ doc }) => passage(doc)) } }),
        };
    }
    const [{ doc, score }, second] = matches;
    const has = (text: string) => {
        const words = contentWords(text);
        return contentWords(topic).every((word) => words.includes(word));
    };
    const named = has(`${doc.title} ${doc.keywords ?? ""}`);
    const covered = named || has(`${doc.title} ${doc.keywords ?? ""} ${doc.body}`);
    const others = matches.slice(1, 4).map((m) => passage(m.doc));
    if (!covered || (second && !named && score < CLEAR_LEAD * second.score)) {
        return { text: "No page is a clear answer to this. These come closest.", more: { heading: "Pages that match", links: [passage(doc), ...others] } };
    }
    return {
        text: excerpt(doc.body),
        from: { ...passage(doc), title: doc.heading ? `${doc.title}: ${doc.heading}` : doc.title },
        ...(others.length > 0 && { more: { heading: "Also mentioned in", links: others } }),
    };
}
