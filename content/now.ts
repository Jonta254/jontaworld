export type NowGroup = {
  label: string;
  intro: string;
  items: { title: string; note: string; href?: string }[];
};

export const NOW: NowGroup[] = [
  {
    label: "Building",
    intro: "A few current builds, each shaped around a different real-world need.",
    items: [
      { title: "Worklane", href: "/portfolio#project-worklane", note: "Running an invited, unpaid pilot for product feedback and research studies, from a clear brief to a reviewed contribution." },
      { title: "Passagewell", href: "/portfolio#project-passagewell", note: "Building a calm Scripture reading and reflection space, with personal notes kept on the reader’s device." },
      { title: "School Results", href: "/portfolio#project-school-results", note: "Developing an academic workspace for learner records, marks review, and draft reporting with synthetic preview data." },
      { title: "Innera", href: "/portfolio#project-innera", note: "Exploring mental health education and discovery through a private demonstration with fictional providers." },
    ],
  },
  {
    label: "Learning",
    intro: "I do not separate learning from the work. Each new thing changes the next thing I build.",
    items: [
      { title: "From people", note: "A question, a hesitation, or the way someone uses a screen often teaches more than a long report." },
      { title: "From the trade", note: "Electrical work keeps teaching me about safety, sequence, accuracy, and making decisions that hold up." },
      { title: "From the code", note: "Every bug is a lesson in assumptions. Every refactor is a lesson in making the next change easier." },
    ],
  },
  {
    label: "Noticing",
    intro: "Every minute, something small can become a useful lesson if I pay attention.",
    items: [
      { title: "Why simple work feels difficult", note: "The clearest interface usually has the most thinking hidden behind it." },
      { title: "Where people pause", note: "Confusion often appears before anyone has the words to explain it." },
      { title: "What lasts", note: "Good systems, good tools, and good relationships all leave room for change." },
    ],
  },
];
