"use client";

import { FormEvent, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Send } from "lucide-react";
import styles from "./contact.module.css";
import { enquiryDraft, providerAccepted } from "./submission";
import { ENQUIRY_SERVICES, enquiryTopic } from "@/content/enquiry";

const subscribe = () => () => {};
const hydrated = () => true;
const serverHydrated = () => false;

type FormState = "idle" | "sending" | "sent" | "error";

export default function ContactForm() {
  const ready = useSyncExternalStore(subscribe, hydrated, serverHydrated);
  const formRef = useRef<HTMLFormElement>(null);
  const sendingRef = useRef(false);
  const copyRevision = useRef(0);
  const [state, setState] = useState<FormState>("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [messageLength, setMessageLength] = useState(0);
  const [copyStatus, setCopyStatus] = useState("");

  useEffect(() => {
    const select = formRef.current?.elements.namedItem("projectType");
    // Only accept one of our public service IDs. Never overwrite a visitor's choice.
    if (select instanceof HTMLSelectElement && !select.value) select.value = enquiryTopic(window.location.search);
  }, []);

  async function copyDraft() {
    if (!ready || !formRef.current || sendingRef.current || messageLength === 0) return;
    const revision = ++copyRevision.current;
    setCopyStatus("");
    const data = new FormData(formRef.current);
    const draft = enquiryDraft({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      projectType: String(data.get("projectType") ?? ""),
      message: String(data.get("message") ?? ""),
    });
    try {
      await navigator.clipboard.writeText(draft);
      if (copyRevision.current === revision) setCopyStatus("Draft copied. Paste it into your email app to send it yourself.");
    } catch {
      if (copyRevision.current === revision) setCopyStatus("Clipboard access is unavailable. You can still select and copy your text manually.");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || sendingRef.current) return;

    for (const name of ["name", "message"]) {
      const field = event.currentTarget.elements.namedItem(name);
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
        field.setCustomValidity(field.value.trim().length < field.minLength
          ? name === "name"
            ? "Please enter your name (at least 2 characters)."
            : "Please write at least 20 characters, excluding spaces at the start or end."
          : "");
      }
    }
    if (!event.currentTarget.reportValidity()) return;

    const formData = Object.fromEntries(new FormData(event.currentTarget));
    if (formData.website) {
      setState("error");
      setStatusMessage("Your message could not be submitted. Please use one of the email options below.");
      return;
    }

    sendingRef.current = true;
    setState("sending");
    setStatusMessage("");
    copyRevision.current++;
    setCopyStatus("");

    try {
      const response = await fetch("https://formsubmit.co/ajax/jontaworld@gmail.com", {
        method: "POST",
        signal: AbortSignal.timeout(20000),
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: String(formData.projectType || "General enquiry") + ": message from " + String(formData.name).trim(),
          _template: "table",
          name: String(formData.name).trim(),
          email: String(formData.email).trim(),
          enquiry: formData.projectType || "General enquiry",
          _captcha: "false",
          _honey: "",
          _url: "https://jontaworld.com/contact",
          message: String(formData.message).trim(),
          botcheck: "",
        }),
      });
      const result: unknown = await response.json();

      if (!response.ok || !providerAccepted(result)) {
        throw new Error("Your message could not be sent. Please try again or use email below.");
      }

      formRef.current?.reset();
      setMessageLength(0);
      setState("sent");
      setStatusMessage("Message accepted by the email service. Thank you. If you do not hear back, please use email below.");
    } catch {
      setState("error");
      setStatusMessage("Your message could not be confirmed. Your text is still here. Please try again or use email below.");
    } finally {
      sendingRef.current = false;
    }
  }

  return (
    <section id="enquiry" className={styles.formSection} aria-labelledby="message-title">
      <div className={styles.formIntro}>
        <p className={styles.label}>Send a message</p>
        <h2 id="message-title">Write to me here.</h2>
        <p>Send a project enquiry by email. Name, email and message are required to send; you can copy an unfinished draft instead.</p>
      </div>

      {/* A native submission before hydration must never put the enquiry in a GET URL. */}
      <noscript><p className={styles.formNote}>The enquiry form requires JavaScript. Please use the direct email options below instead.</p></noscript>
      <form ref={formRef} method="post" className={styles.form} onSubmit={submit} aria-busy={state === "sending"} onInput={(event) => {
        copyRevision.current++;
        setCopyStatus("");
        if (state === "sent") {
          setState("idle");
          setStatusMessage("");
        }
        const field = event.target;
        if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
          field.setCustomValidity("");
          if (field.name === "message") setMessageLength(field.value.length);
        }
      }}>
        <div className={styles.formRow}>
          <label>
            <span>Name (required)</span>
            <input name="name" type="text" autoComplete="name" minLength={2} maxLength={80} disabled={state === "sending"} required />
          </label>
          <label>
            <span>Email (required)</span>
            <input name="email" type="email" autoComplete="email" maxLength={254} disabled={state === "sending"} required />
          </label>
        </div>

        <label>
          <span>What can I help with? (optional)</span>
          <select name="projectType" defaultValue="" disabled={state === "sending"}>
            <option value="">Choose one if useful</option>
            <option>Website (not sure which type)</option>
            {ENQUIRY_SERVICES.map(service => <option key={service.id}>{service.label}</option>)}
            <option>Role or collaboration</option>
            <option>Something else</option>
          </select>
        </label>

        <label>
          <span>Message (required)</span>
          <textarea
            name="message"
            rows={7}
            minLength={20}
            maxLength={4000}
            aria-describedby="message-hint"
            disabled={state === "sending"}
            placeholder="Tell me what you need, who it is for, and what a good result would look like."
            required
          />
        </label>

        <div className={styles.fieldHelp}>
          <p id="message-hint" className={styles.fieldHint}>20–4,000 characters. A short outline is enough to start.</p>
          <span className={styles.characterCount}>{messageLength.toLocaleString("en-US")} / 4,000</span>
        </div>

        <label className={styles.honeypot} aria-hidden="true">
          <span>Website</span>
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>

        <div className={styles.formFooter}>
          <button type="submit" disabled={!ready || state === "sending"}>
            <Send aria-hidden="true" />
            {state === "sending" ? "Sending" : "Send message"}
          </button>
          <p className={styles.formNote}>FormSubmit processes your name, email, and message to send the enquiry. I use your details to reply. You can also email me directly below.</p>
        </div>

        <p
          className={styles.formStatus}
          data-state={state}
          role={state === "error" ? "alert" : "status"}
          aria-live="polite"
        >
          {statusMessage}
        </p>
        <div className={styles.recovery}>
          <button type="button" data-copy-draft disabled={!ready || state === "sending" || messageLength === 0} onClick={copyDraft} aria-describedby="copy-draft-note">Copy enquiry draft</button>
          <a href="#contact-options">Use email instead</a>
          <p id="copy-draft-note">Copying includes the details you entered in your device clipboard. It does not send or save your draft on this site.</p>
          <p data-copy-status role="status" aria-live="polite">{copyStatus}</p>
        </div>
      </form>
    </section>
  );
}
