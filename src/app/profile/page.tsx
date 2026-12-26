import type { Metadata } from "next";
import { Profile } from "./profile";

export const metadata: Metadata = { title: "Profile | AI Engineering OS", description: "Your name, level, badges and saved lessons." };

export default function ProfilePage() {
    return <Profile />;
}
