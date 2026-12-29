"use client";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/lib/data";
import { sendContact } from "@/lib/api";
import { PeekingCharacters } from "./ui/PeekingCharacters";
import { Icon } from "./ui/Icons";

const empty = { name: "", email: "", message: "", website: "" };
function ContactForm() {
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [focusField, setFocusField] = useState(null);
  const [typing, setTyping] = useState(false);
  const typingTimer = useRef(0);
  useEffect(() => () => clearTimeout(typingTimer.current), []);
  const update = (k) => (e) => {
    setForm(f => ({ ...f, [k]: e.target.value }));
    if (k === "website") return;
    setTyping(true);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => setTyping(false), 650);
  };
  async function submit(e) {
    e.preventDefault(); setStatus("sending"); setErrorMsg(""); setTyping(false);
    try {
      await sendContact(form);
      setStatus("done"); setForm(empty); setFocusField(null);
    } catch (err) {
      setStatus("error"); setErrorMsg(err.message || "Something went wrong — please try again.");
    }
  }
  return (
    <div className="contact-form-wrap contact-interactive">
      <PeekingCharacters focusField={focusField} typing={typing} status={status} />
      {status === "done" ? (
        <div className="contact-success-card" role="status"><span className="contact-success-tick">✓</span><h3>Message sent.</h3><p>Thank you! I&apos;ll get back to you soon.</p><button type="button" onClick={() => setStatus("idle")}>Send another <span aria-hidden="true">↗</span></button></div>
      ) : (
        <form className="contact-form" onSubmit={submit}>
          <input type="text" name="website" value={form.website} onChange={update("website")} className="contact-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <div className="contact-form-row">
            <label><span>Name</span><input id="contact-name" name="name" type="text" required value={form.name} onChange={update("name")} onFocus={() => setFocusField("name")} onBlur={() => setFocusField(null)} autoComplete="name" placeholder="Your name" /></label>
            <label><span>Email</span><input id="contact-email" name="email" type="email" required value={form.email} onChange={update("email")} onFocus={() => setFocusField("email")} onBlur={() => setFocusField(null)} autoComplete="email" placeholder="you@email.com" /></label>
          </div>
          <label><span>Message</span><textarea id="contact-message" name="message" required rows={5} value={form.message} onChange={update("message")} onFocus={() => setFocusField("message")} onBlur={() => { setFocusField(null); setTyping(false); }} placeholder="What are you working on?" /></label>
          {status === "error" && <div className="contact-form-error" role="alert">{errorMsg} <a href={`mailto:${profile.email}`}>Email me directly</a>.</div>}
          <button type="submit" className="contact-form-submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"} <Icon name="arrow" /></button>
        </form>
      )}
    </div>
  );
}
export function Contact() {
  return (
    <section className="section contact-renewed" id="contact">
      <div className="contact contact-panel">
        <div className="contact-heading">
          <div className="eyebrow-row"><span className="tick" /><span className="mono">Say hello</span></div>
          <h2 className="section-title">Let&apos;s build<br />something good<span className="dot">.</span></h2>
          <a href={`mailto:${profile.email}`} className="contact-email">{profile.email}<span aria-hidden="true">↗</span></a>
        </div>
        <ContactForm />
      </div>
      <div className="contact-links">
        <a href={profile.github} target="_blank" rel="noreferrer" className="contact-link"><span className="cl-icon"><Icon name="github" /></span><span className="cl-text">GitHub</span></a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer" className="contact-link"><span className="cl-icon"><Icon name="linkedin" /></span><span className="cl-text">LinkedIn</span></a>
        <a href={`mailto:${profile.email}`} className="contact-link"><span className="cl-icon"><Icon name="mail" /></span><span className="cl-text">Email</span></a>
      </div>
    </section>
  );
}
