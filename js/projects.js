/* Project content. Add a real screenshot to a project by putting a file in /assets and adding it to `demos`. */
window.PROJECTS = [
  {
    id: "ai-ecosystem",
    kicker: "Project 01",
    title: "AI Ecosystem",
    tag: "One private AI that runs the whole house.",
    cover: { type: "img", src: "assets/ai-ecosystem-cover.webp", alt: "AI Ecosystem prototype: a black box with two blue LCD screens reading 'Hello Ironman! Jarvis Ready!'" },
    badge: "Hackathon runner-up",
    demos: [
      { src: "assets/ai-ecosystem-cover.webp", alt: "AI Ecosystem prototype with two LCD screens", caption: "The prototype" }
    ],
    sections: [
      {
        h: "Problem statement",
        p: "Every device at home talks to its own cloud app. Phones, laptops, cameras and speakers each run a separate assistant, share no context and send private family data outside the house. A person who moves from one device to another starts from zero, and every family member gets the same generic AI."
      },
      {
        h: "The idea",
        list: [
          "A local server runs the LLM, and the hardware, household applications, mobile and laptop all have electronic access to it.",
          "Each person gets their own customised AI settings.",
          "Camera feeds, doorstep delivery and other house events are handled by the same brain.",
          "A session follows you: laptop to mobile, mobile to the voice device in the house.",
          "The model is fine-tuned on the family's own data.",
          "Everything stays on the local network. Outside the house, a link accessible only to the user opens it.",
          "It connects every electronic device in the home."
        ]
      },
      { h: "Prototype", p: "The first working prototype has just been built: a compact box with two LCD displays that greets the user and shows the live time and date." }
    ],
    links: []
  },
  {
    id: "tui-ai",
    kicker: "Project 02",
    title: "TUI AI",
    tag: "An AI assistant that lives inside your terminal.",
    cover: { type: "img", src: "assets/tui-ai-main.webp", alt: "TUI AI main screen with a chat panel, quick-access tree and live status bar" },
    demos: [
      { src: "assets/tui-ai-welcome.webp", alt: "TUI AI welcome screen with ASCII logo", caption: "Welcome screen" },
      { src: "assets/tui-ai-onboarding.webp", alt: "TUI AI first-run onboarding form", caption: "Onboarding" },
      { src: "assets/tui-ai-main.webp", alt: "TUI AI main screen with chat", caption: "Main screen" }
    ],
    sections: [
      {
        h: "Problem statement",
        p: "Developers live in the terminal, but talking to an AI means leaving it for a browser tab. TUI AI keeps the conversation, the system status and quick tools in one keyboard-first text interface."
      },
      {
        h: "How it works",
        list: [
          "A welcome screen starts the app with a single key.",
          "First-run onboarding collects the AI name, your name, location, 12 or 24-hour clock, provider, model and API key. Every field is validated, and the key is saved to a local .env.",
          "The main screen shows a live status bar (CPU, RAM, battery, time, date), a quick-access tree, the chat panel and an input box.",
          "A message goes to a routing function in a background worker thread, so the interface never freezes. A Thinking placeholder is replaced by the answer.",
          "The router reloads the config and the key, then calls Groq or Google Gemini and returns a plain string, either the reply or a readable error.",
          "Replies are rendered safely, so square brackets in an answer can't break the interface markup."
        ]
      },
      { h: "Built with", chips: ["Python 3.12", "Textual", "Groq", "Google Gemini"] }
    ],
    links: [{ label: "GitHub repo", href: "https://github.com/itzme4/TUI_AI" }]
  },
  {
    id: "teddy-bear",
    kicker: "Project 03",
    title: "Teddy Bear Extension",
    tag: "A teddy that reacts while you chat with AI.",
    cover: { type: "teddy" },
    demos: [],
    sections: [
      {
        h: "Problem statement",
        p: "Chatting with an AI in the browser is plain text on a page, with nothing that reacts to what the AI says. Teddy Bear Extension adds a small companion that makes the conversation feel alive."
      },
      {
        h: "What it does",
        list: [
          "A browser extension that adds a teddy bear to AI chat websites.",
          "The teddy can appear as a 3D or a 2D character.",
          "It reacts to the AI's output while you chat."
        ]
      }
    ],
    links: [{ label: "GitHub repo", href: "https://github.com/itzme4/teddy-bear-extension" }]
  }
];
