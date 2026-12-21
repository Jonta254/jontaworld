/** FormSubmit has returned both boolean and string success values. Reject every other value. */
export function providerAccepted(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const success = (value as { success?: unknown }).success;
  return success === true || success === "true";
}

/** Prepare a plain-text draft for an explicit clipboard action, never storage. */
export function enquiryDraft(fields: { name: string; email: string; projectType: string; message: string }): string {
  return [
    `Name: ${fields.name.trim()}`,
    `Email: ${fields.email.trim()}`,
    `Enquiry: ${fields.projectType.trim() || "General enquiry"}`,
    "",
    fields.message.trim(),
  ].join("\n");
}
