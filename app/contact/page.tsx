import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach Misahna on WhatsApp, phone or email. Pune, Maharashtra.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="wrap page two-col">
      <div>
        <h1 className="h1">Contact</h1>
        <dl className="contact-list">
          <div>
            <dt>WhatsApp and phone</dt>
            <dd>
              <a href={site.whatsapp} target="_blank" rel="noopener" className="u">
                {site.phoneDisplay}
              </a>
            </dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${site.email}`} className="u">
                {site.email}
              </a>
            </dd>
          </div>
          <div>
            <dt>Address</dt>
            <dd>
              {site.addressLines.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </dd>
          </div>
          {site.grievanceOfficer && (
            <div>
              <dt>Grievance officer</dt>
              <dd>{site.grievanceOfficer}</dd>
            </div>
          )}
          {site.gstin && (
            <div>
              <dt>GSTIN</dt>
              <dd>{site.gstin}</dd>
            </div>
          )}
        </dl>
      </div>
      <ContactForm email={site.email} />
    </div>
  );
}
