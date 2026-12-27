import type { Metadata } from "next";
import { Analytics } from "./analytics";

export const metadata: Metadata = { title: "Progress | AI Engineering OS", description: "Your study time, activity and mastery." };

export default function AnalyticsPage() {
    return <Analytics />;
}
