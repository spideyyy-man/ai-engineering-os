import { COURSES } from "./content/generated/courses";
import type { QuizQuestion } from "./content/types";
import { KNOWLEDGE } from "./content/corpus";
import { contentWords, search } from "./ml";
import { mastery, type CourseProgress } from "./progress";

export interface TutorReply {
    text: string;
    source?: { label: string; href: string };
    /** Set when the tutor is waiting for an answer to this question. */
    quiz?: QuizQuestion;
}

const LETTERS = "ABCD";

const COURSE_DOCS = COURSES.map((course) => ({
    title: `${course.title} ${course.topic} ${course.tags.join(" ")}`,
    body: course.lessons.map((l) => `${l.title} ${l.body}`).join(" "),
    course,
}));

function weakest(progress: Record<string, CourseProgress>): TutorReply {
    const started = COURSES.filter((c) => progress[c.slug]);
    if (!started.length) {
        return { text: "You haven't started a course yet, so I have nothing to go on. **Python for AI Engineers** is a good first step.", source: { label: COURSES[0].title, href: `/courses/${COURSES[0].slug}` } };
    }
    const ranked = started
        .map((course) => ({ course, score: mastery(course, progress[course.slug]) }))
        .sort((a, b) => a.score - b.score);
    const { course } = ranked[0];
    return {
        text: `Your mastery so far, lowest first:\n\n${ranked.map((r) => `- **${r.course.topic}**: ${r.score}%`).join("\n")}\n\nI would work on **${course.topic}** next.`,
        source: { label: course.title, href: `/courses/${course.slug}` },
    };
}

/**
 * Answers from the app's own lessons, papers and interview notes. There is no language model here:
 * it finds the best matching passage, so it cannot make anything up.
 */
export function tutorReply(
    message: string,
    pending: QuizQuestion | undefined,
    progress: Record<string, CourseProgress>,
    random = Math.random
): TutorReply {
    const letter = message.trim().match(/^([a-d])[.)]?$/i)?.[1].toUpperCase();
    if (pending && letter) {
        const right = `**${LETTERS[pending.answer]}. ${pending.options[pending.answer]}**`;
        return { text: LETTERS.indexOf(letter) === pending.answer ? `Correct! It is ${right}. ${pending.why}` : `Not quite. The answer is ${right}. ${pending.why}` };
    }
    if (/\b(weak|study next|learn next|what next)\b/i.test(message)) return weakest(progress);
    if (/\b(quiz|test) me\b/i.test(message)) {
        const topic = message.replace(/\b(quiz|test) me\b/i, "");
        const found = search(topic, COURSE_DOCS)[0]?.course;
        if (!found && contentWords(topic).length) {
            return { text: `I don't have a quiz on that. I can quiz you on: ${COURSES.map((c) => c.topic).join(", ")}.` };
        }
        const course = found ?? COURSES[Math.floor(random() * COURSES.length)];
        const quiz = course.quiz[Math.floor(random() * course.quiz.length)];
        return {
            text: `**${course.topic}**: ${quiz.question}\n\n${quiz.options.map((o, i) => `- **${LETTERS[i]}.** ${o}`).join("\n")}\n\nReply with a letter.`,
            quiz,
        };
    }
    const match = search(message, KNOWLEDGE)[0];
    if (!match) {
        return { text: "I couldn't find that in the lessons, papers or interview notes. Try a topic such as **attention**, **LoRA** or **chunking**." };
    }
    return { text: `**${match.title}**\n\n${match.body}`, source: { label: match.source, href: match.href } };
}
