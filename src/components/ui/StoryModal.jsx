"use client";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { PageTurnBook } from "./PageTurnBook";

export function StoryModal({ open, onClose, title, paragraphs }) {
  const closeRef = useRef(null), previous = useRef(null), dialog = useRef(null);
  useEffect(() => {
    if (!open) return;
    previous.current = document.activeElement;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => closeRef.current?.focus());
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && dialog.current) {
        const focusable = Array.from(dialog.current.querySelectorAll("button:not(:disabled),a[href],input,[tabindex='0']")).filter(el => !el.closest("[inert]"));
        if (!focusable.length) return;
        if (e.shiftKey && document.activeElement === focusable[0]) { e.preventDefault(); focusable.at(-1).focus(); }
        else if (!e.shiftKey && document.activeElement === focusable.at(-1)) { e.preventDefault(); focusable[0].focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey);
      document.body.style.overflow = before;
      previous.current?.focus();
    };
  }, [open, onClose]);
  if (typeof document === "undefined") return null;
  const pages = paragraphs.map((p, i) => (
    <article className="journal-entry" key={i}>
      {i === 0 ? <><span className="journal-byline">Personal journal · Laxman Bhandari</span><h3>{title}</h3></> : <span className="journal-byline">{title}</span>}
      <p>{p}</p>
      {i === paragraphs.length - 1 && <div className="journal-signoff">Laxman<span>.</span></div>}
    </article>
  ));
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="journal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} data-lenis-prevent>
          <motion.div ref={dialog} className="journal-dialog" initial={{ opacity: 0, y: 16, rotateX: -4 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, y: 12 }} onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={title}>
            <button ref={closeRef} className="journal-close" type="button" onClick={onClose} aria-label="Close journal">×</button>
            <PageTurnBook pages={pages} label="Personal journal" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>, document.body
  );
}
