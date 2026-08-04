import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const quotes = [
  { text: "Imagination is more important than knowledge.", author: "Albert Einstein" },
  { text: "Nothing in life is to be feared, it is only to be understood.", author: "Marie Curie" },
  { text: "If I have seen further it is by standing on the shoulders of Giants.", author: "Isaac Newton" },
  { text: "The first principle is that you must not fool yourself—and you are the easiest person to fool.", author: "Richard Feynman" },
  { text: "Learning never exhausts the mind.", author: "Leonardo da Vinci" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Be yourself; everyone else is already taken.", author: "Oscar Wilde" },
  { text: "There is no greater agony than bearing an untold story inside you.", author: "Maya Angelou" },
  { text: "The present is theirs; the future, for which I really worked, is mine.", author: "Nikola Tesla" },
  { text: "Stay hungry, stay foolish.", author: "Stewart Brand" },
  { text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
  { text: "Talk is cheap. Show me the code.", author: "Linus Torvalds" },
  { text: "First, solve the problem. Then, write the code.", author: "John Johnson" },
  { text: "Any sufficiently advanced technology is indistinguishable from magic.", author: "Arthur C. Clarke" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
];

export default function (pi: ExtensionAPI) {
  pi.on("session_start", async (_event, ctx) => {
    const idx = Math.floor(Math.random() * quotes.length);
    const q = quotes[idx];
    ctx.ui.notify(`💬 "${q.text}" — ${q.author}`, "info");
  });
}
