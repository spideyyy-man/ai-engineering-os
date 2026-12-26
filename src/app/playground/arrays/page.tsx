import type { Metadata } from "next";
import { ArrayPlayground } from "./array-playground";

export const metadata: Metadata = { title: "Array playground | AI Engineering OS", description: "Experiment with NumPy in your browser. Every array is drawn as coloured cells." };

export default function ArrayPlaygroundPage() {
    return <ArrayPlayground />;
}
