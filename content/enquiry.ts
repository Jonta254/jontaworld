/** Public service identifiers, not visitor data. Keep referral URLs allowlisted. */
export const ENQUIRY_SERVICES = [
  { id: "01", label: "Personal or portfolio website" },
  { id: "02", label: "Business website" },
  { id: "03", label: "Web app or internal tool" },
  { id: "04", label: "Online store" },
  { id: "05", label: "Landing page" },
  { id: "06", label: "Logo or visual identity" },
  { id: "07", label: "Website improvement" },
] as const;

export function serviceEnquiryHref(id: string): string {
  return ENQUIRY_SERVICES.some(service => service.id === id)
    ? `/contact?service=${id}#enquiry`
    : "/contact#enquiry";
}

export function enquiryTopic(search: string): string {
  const id = new URLSearchParams(search).get("service");
  return ENQUIRY_SERVICES.find(service => service.id === id)?.label ?? "";
}

/** Recommend a service from the type of work shown, not from visitor data. */
const CASE_SERVICES: Readonly<Record<string, string>> = {
  "pure-entertainment": "02",
  apprenticelog: "03",
  electracore: "03",
  traildesk: "03",
  safesignal: "03",
  digilearn: "03",
};

export function caseStudyEnquiryHref(slug: string): string {
  return serviceEnquiryHref(Object.hasOwn(CASE_SERVICES, slug) ? CASE_SERVICES[slug] : "");
}
