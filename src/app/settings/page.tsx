import type { Metadata } from "next";
import { Settings } from "./settings";

export const metadata: Metadata = { title: "Settings | AI Engineering OS", description: "Theme, daily goal and your saved data." };

export default function SettingsPage() {
    return <Settings />;
}
