/** Short, read-only-first walkthroughs for the public products in projects.ts.
 * These are instructions for exploring the real products, not embedded replicas.
 * Keep capability boundaries aligned with the case-study evidence. */
export type ProductWalkthrough = {
  goal: string;
  steps: readonly { title: string; detail: string }[];
  limitation: string;
};

export const PRODUCT_WALKTHROUGHS: Readonly<Record<string, ProductWalkthrough>> = {
  "pure-entertainment": {
    goal: "Explore an entertainment brand from discovery to collection browsing.",
    steps: [
      { title: "Discover the brand", detail: "Browse the events and editorial content to see how the site communicates its identity." },
      { title: "Inspect a collection item", detail: "Open the collection, choose an item and review its product information." },
      { title: "Review the shopping flow", detail: "Explore the bag and saved pieces. Stop before entering checkout or contact details." },
    ],
    limitation: "This is a commerce preview; payments, ticket issuance and production enquiry storage are not enabled.",
  },
  apprenticelog: {
    goal: "See how a trade record moves from daily work to a review-ready log.",
    steps: [
      { title: "Read the dashboard", detail: "Compare recorded time, approved time and work awaiting review." },
      { title: "Inspect the entry structure", detail: "Open the new-entry form and look at work details, competency links and evidence fields without entering real records." },
      { title: "Review reporting", detail: "Explore the competencies, reviews and reports screens to see how records are organised." },
    ],
    limitation: "The public preview stores records in the current browser; shared accounts and cloud sync are not active.",
  },
  electracore: {
    goal: "Explore the path from an electrical concept to a calculation or circuit.",
    steps: [
      { title: "Choose a learning topic", detail: "Browse the learning paths and inspect a lesson with a diagram or knowledge check." },
      { title: "Open a calculator", detail: "Inspect a calculator's inputs, units and explanation using a hypothetical example." },
      { title: "Explore the circuit designer", detail: "Look at the available components and how the workspace represents circuits." },
    ],
    limitation: "Use the tools for learning and hypothetical examples, not as approval for real electrical installation work.",
  },
  traildesk: {
    goal: "Follow an outdoor trip from destination research to preparation.",
    steps: [
      { title: "Find a destination", detail: "Browse the destination catalogue and narrow it using the available filters." },
      { title: "Inspect a guide", detail: "Open a destination to review its route context and trip information." },
      { title: "Explore preparation", detail: "Open the planning and gear views to see how trip details and checklists are structured." },
    ],
    limitation: "This is a planning tool, not a live navigation or emergency service. Independently verify conditions before real travel.",
  },
  safesignal: {
    goal: "Inspect how a lone-worker check-in interface communicates state.",
    steps: [
      { title: "Read the preview limits", detail: "Review the product's explanation of what the on-device demonstration does and does not do." },
      { title: "Inspect the check-in screen", detail: "Look at the timer, check-in controls and session information; no location permission is needed for this walkthrough." },
      { title: "Explore the supervisor view", detail: "Review the labelled sample states and local history presentation." },
    ],
    limitation: "No monitoring, messaging, calls or dispatch of help are provided. Do not rely on this preview for anyone's safety.",
  },
  digilearn: {
    goal: "Explore a structured digital-skills learning journey.",
    steps: [
      { title: "Choose a skill area", detail: "Browse the learning paths and compare the outcomes for different topics." },
      { title: "Inspect a course", detail: "Use the course library to review its lesson structure and access status." },
      { title: "Explore a lesson", detail: "Open an available lesson and inspect the learning material and progress interface." },
    ],
    limitation: "This walkthrough uses publicly available learning content; progress in the preview is stored in the current browser.",
  },
};
