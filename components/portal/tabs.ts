// Kept apart from the client shell so the server can list the pages at build time.
import { BookOpen, HeartHandshake, Home, MessageCircle, PenLine, Route, Sparkles, UserRound, Users } from "lucide-react";

export const tabs = [
  ["home", "Home", Home], ["journey", "My journey", Route], ["groups", "Prayer groups", Users], ["messages", "Messages", MessageCircle],
  ["community", "Testimonies", Sparkles], ["confess", "Confess", PenLine], ["help", "Help now", HeartHandshake],
  ["resources", "Resources", BookOpen], ["account", "Account", UserRound],
] as const;
export type Tab = (typeof tabs)[number][0];
