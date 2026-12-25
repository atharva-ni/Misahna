"use client";

import { useState } from "react";

export function ContactForm({ email }: { email: string }) {
  const [name, setName] = useState("");
  const [order, setOrder] = useState("");
  const [message, setMessage] = useState("");

  return (
    <form
      className="stack-form"
      onSubmit={(e) => {
        e.preventDefault();
        const subject = order ? `Order ${order}` : `Message from ${name || "the website"}`;
        const body = `${message}\n\n${name}${order ? `\nOrder number: ${order}` : ""}`;
        window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      }}
    >
      <h2 className="h-small">Send a message</h2>
      <label>
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
      </label>
      <label>
        Order number, if you have one
        <input value={order} onChange={(e) => setOrder(e.target.value)} />
      </label>
      <label>
        Message
        <textarea rows={6} value={message} onChange={(e) => setMessage(e.target.value)} required />
      </label>
      <button type="submit" className="btn btn-block">
        Open in email
      </button>
    </form>
  );
}
