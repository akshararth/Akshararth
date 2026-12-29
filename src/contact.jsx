import React, { useState, useContext, useEffect, useRef } from "react";
import {
  Icon,
  Context,
  Section,
  Blocks,
  topicFor,
  ContactLinks,
} from "./ui.jsx";

const identity = [
  ["name", "Name", "name"],
  ["company", "Company or firm", "organization"],
  ["phone", "Mobile number", "tel"],
  ["email", "Email", "email"],
  ["city", "City or project location", "address-level2"],
  ["industry", "Industry or business type"],
];
const trade = [
  "trade",
  "Export or import activity",
  [
    "Domestic only",
    "Exports",
    "Imports",
    "Both exports and imports",
    "Planning international trade",
  ],
];
const finance = [
  ["turnover", "Annual turnover"],
  ["bank", "Existing bank"],
  ["loan", "Existing loans"],
  ["funding", "Funding required"],
  ["purpose", "Purpose of funding"],
  ["timeline", "Funding timeline"],
  trade,
  ["security", "Available security"],
];
const incentive = [
  ["business", "Business status", ["New business", "Existing business"]],
  [
    "project",
    "Project type",
    [
      "New unit",
      "Expansion",
      "Modernisation",
      "Diversification",
      "Relocation",
      "Other",
    ],
  ],
  ["investment", "Proposed investment"],
  ["plant", "Plant and machinery investment"],
  ["jobs", "Expected employment"],
  trade,
  ["bankFinance", "Existing bank finance"],
  ["funding", "Funding required"],
  ["stage", "Current project stage"],
];
const message = ["message", "Message"];
const titles = { Funding: "Funding assessment", Subsidy: "Subsidy assessment" };
const required = ["name", "company", "city", "message"];
const labels = Object.fromEntries([
  ...identity,
  ...finance,
  ...incentive,
  message,
]);
const amountFields = [
  "turnover",
  "loan",
  "funding",
  "investment",
  "plant",
  "bankFinance",
];
function validate(data) {
  const errors = {};
  for (const k of required)
    if (!data[k]?.trim())
      errors[k] = "Please enter " + labels[k].toLowerCase() + ".";
  const phone = data.phone?.trim(),
    email = data.email?.trim();
  if (!phone && !email)
    errors.phone = "Add a mobile number or an email address.";
  if (
    (phone && !/^\+?[0-9 ()-]+$/.test(phone)) ||
    (phone && !/^\d{7,15}$/.test(phone.replace(/\D/g, "")))
  )
    errors.phone = "Enter a phone number with 7 to 15 digits.";
  if (email && !/^[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)+$/.test(email))
    errors.email = "Enter an email address such as name@example.com.";
  if (!data.consent)
    errors.consent = "Please confirm that Akshararth may contact you.";
  return errors;
}
function Draft({ body, contacts, subject }) {
  const [copy, setCopy] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "nearest" });
  }, [body]);
  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(body);
      setCopy(true);
    } catch {
      ref.current.focus();
      ref.current.select();
    }
  }
  const href =
    contacts.queries.href +
    "?subject=" +
    encodeURIComponent(subject) +
    "&body=" +
    encodeURIComponent(body);
  return (
    <div className="full draft">
      <label>
        Review your draft
        <textarea readOnly ref={ref} rows={7} value={body} />
      </label>
      <p>
        Nothing has been sent. Send the draft from your email app or copy it
        into a message to{" "}
        <a href={contacts.queries.href}>{contacts.queries.label}</a>.
      </p>
      <div className="actions">
        {href.length < 1900 && (
          <a className="btn" href={href}>
            Open email app <Icon name="mail" size={18} />
          </a>
        )}
        <button
          type="button"
          className="btn outline"
          onClick={copyDraft}
          aria-live="polite"
        >
          {copy ? "Copied" : "Copy message"}
          <Icon name={copy ? "check" : "copy"} size={18} />
        </button>
      </div>
    </div>
  );
}
export function Contact() {
  const {
    page: { sections: s, form },
    contacts,
    directory,
    ready,
  } = useContext(Context);
  const [service, setService] = useState("Funding");
  const [origin, setOrigin] = useState("");
  const [data, setData] = useState({});
  const [errors, setErrors] = useState({});
  const [draft, setDraft] = useState("");
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const from = directory.find((p) => p.id === Number(query.get("from")));
    const topic =
      query.get("service") === "Subsidy" || topicFor(from) === "Subsidy"
        ? "Subsidy"
        : "Funding";
    setService(topic);
    if (from && topicFor(from) === topic) setOrigin(from.label);
  }, []);
  const detail = service === "Subsidy" ? incentive : finance;
  const subject =
    "Akshararth — " + titles[service] + (origin ? " — " + origin : "");
  function onChange(e) {
    const { name, value, checked } = e.target;
    setDraft("");
    setData({ ...data, [name]: name === "consent" ? checked : value });
    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
      ...(["email", "phone"].includes(name)
        ? { phone: undefined, email: undefined }
        : {}),
    }));
  }
  function prepare(e) {
    e.preventDefault();
    const invalid = validate(data);
    setErrors(invalid);
    if (Object.keys(invalid).length) {
      const field = Array.from(e.currentTarget.elements).find(
        (el) => invalid[el.name],
      );
      requestAnimationFrame(() => {
        field?.focus({ preventScroll: true });
        field?.scrollIntoView({ block: "center", behavior: "instant" });
      });
      return;
    }
    const entries = [...identity, ...detail, message]
      .filter(([k]) => data[k]?.trim())
      .map(([k, label]) => label + ": " + data[k].trim());
    setDraft([subject, "", ...entries, "", form.consent].join("\r\n"));
  }
  function aria(name) {
    return {
      name,
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? name + "-error" : undefined,
    };
  }
  function error(name) {
    return (
      errors[name] && (
        <span className="error" id={name + "-error"}>
          {errors[name]}
        </span>
      )
    );
  }
  function field([key, title, options]) {
    const req = required.includes(key),
      props = { ...aria(key), value: data[key] || "", onChange, required: req };
    return (
      <label key={key} className={key === "message" ? "full" : undefined}>
        <span>
          {title}
          {req ? " *" : ""}
        </span>
        {key === "message" ? (
          <textarea
            {...props}
            maxLength={600}
            rows={4}
            placeholder={
              service === "Funding"
                ? "What do you need to finance, and when?"
                : "What are you investing in, and where?"
            }
          />
        ) : Array.isArray(options) ? (
          <select {...props}>
            <option value="">Select if applicable</option>
            {options.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        ) : (
          <input
            {...props}
            autoComplete={options || "off"}
            type={key === "phone" ? "tel" : key === "email" ? "email" : "text"}
            maxLength={key === "phone" ? 24 : 100}
            placeholder={
              amountFields.includes(key) ? "Approximate amount in ₹" : undefined
            }
          />
        )}
        {error(key)}
      </label>
    );
  }
  return (
    <Section className="contact-section">
      <div className="contact-grid">
        <div className="contact-info">
          <h2>{s[1].title}</h2>
          <div className="contact-links">
            <ContactLinks />
          </div>
          {s.slice(2).map((section) => (
            <div key={section.title}>
              <h2>{section.title}</h2>
              <Blocks blocks={section.blocks} />
            </div>
          ))}
        </div>
        <form id="enquiry" method="post" noValidate onSubmit={prepare}>
          {!ready ? (
            <div className="form basic-contact">
              <h2 className="full">{form.title}</h2>
              <a className="btn full" href={contacts.queries.href}>
                Enquire by email <Icon name="mail" />
              </a>
            </div>
          ) : (
            <fieldset className="form">
              <h2 className="full">{form.title}</h2>
              <div
                role="group"
                aria-label="Assessment type"
                className="full type-switch"
              >
                {Object.entries(titles).map(([k, title]) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={service === k}
                    onClick={() => {
                      if (k !== service) {
                        setService(k);
                        setErrors({});
                        setDraft("");
                        setOrigin("");
                      }
                    }}
                  >
                    {title}
                  </button>
                ))}
              </div>
              {origin && (
                <p className="full origin">
                  Regarding {origin}{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setOrigin("");
                      setDraft("");
                    }}
                  >
                    Remove
                  </button>
                </p>
              )}
              <p className="full">
                Fields marked * are required. Add a mobile number or an email
                address so we can respond.
              </p>
              {identity.map(field)}
              <details className="full more-fields" key={service}>
                <summary>
                  {service === "Funding"
                    ? "Funding details"
                    : "Project and investment details"}{" "}
                  (optional)
                  <Icon name="plus" />
                </summary>
                <div>{detail.map(field)}</div>
              </details>
              {field(message)}
              <div className="full">
                <label className="consent">
                  <input
                    type="checkbox"
                    required
                    {...aria("consent")}
                    checked={!!data.consent}
                    onChange={onChange}
                  />
                  {form.consent} *
                </label>
                {error("consent")}
              </div>
              <p className="full demo-note">
                This form prepares an email on your device. Please omit account
                numbers and personal documents.
              </p>
              <button type="submit" className="btn full">
                {form.button}
                <Icon name="mail" size={17} />
              </button>
              {draft && (
                <Draft body={draft} contacts={contacts} subject={subject} />
              )}
            </fieldset>
          )}
        </form>
      </div>
    </Section>
  );
}
