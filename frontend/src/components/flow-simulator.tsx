"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Mail, MessageCircle, MonitorSmartphone, Play, RotateCcw, UserCheck } from "lucide-react";

/**
 * Intelligence Lab — Automation flow simulator.
 * Fully client-side with clearly labelled simulated data. It demonstrates the
 * pattern ShiftCode uses (e.g. Nova): classify → draft → human approves → sync.
 */

type Trigger = "whatsapp" | "form" | "email";

const triggers: { id: Trigger; label: string; icon: typeof Mail; message: string }[] = [
  {
    id: "whatsapp",
    label: "WhatsApp message",
    icon: MessageCircle,
    message: "Hi, do you have the oak dining table in stock? I'd need 2.",
  },
  {
    id: "form",
    label: "Website form",
    icon: MonitorSmartphone,
    message: "We need a quote for redesigning our booking website.",
  },
  {
    id: "email",
    label: "Email",
    icon: Mail,
    message: "Our invoice #1042 shows the wrong amount — can you check?",
  },
];

const outcomes: Record<Trigger, { intent: string; draft: string; record: string; notify: string }> = {
  whatsapp: {
    intent: "order_enquiry · confidence 0.94",
    draft: "Yes — the oak dining table is in stock. Shall I prepare an order for 2 for you to confirm?",
    record: "Lead created · product: dining table ×2 · channel: WhatsApp",
    notify: "Sales notified only after customer confirms",
  },
  form: {
    intent: "new_project · confidence 0.91",
    draft: "Thanks — to scope this, could you share your current site and the main booking issue?",
    record: "Opportunity created · type: website redesign · source: form",
    notify: "Project lead assigned · follow-up due in 1 business day",
  },
  email: {
    intent: "billing_issue · confidence 0.88",
    draft: "Sorry about that — we're checking invoice #1042 and will reply with a corrected copy.",
    record: "Ticket opened · priority: normal · linked to invoice #1042",
    notify: "Finance notified · customer kept in the loop",
  },
};

const steps = [
  { key: "receive", label: "Receive", detail: "Message captured from the channel" },
  { key: "classify", label: "Classify", detail: "AI labels intent and confidence" },
  { key: "draft", label: "Draft", detail: "AI drafts a reply from approved knowledge" },
  { key: "approve", label: "Approve", detail: "A person reviews before anything is sent" },
  { key: "sync", label: "Record", detail: "CRM / ticket updated automatically" },
  { key: "notify", label: "Notify", detail: "The right person is told" },
] as const;

export function FlowSimulator() {
  const [trigger, setTrigger] = useState<Trigger>("whatsapp");
  const [step, setStep] = useState(-1); // -1 idle, 0..n running, n done
  const [approved, setApproved] = useState(false);
  const timers = useRef<number[]>([]);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => timers.current.forEach(clearTimeout);
  }, []);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const advanceTo = (from: number, to: number) => {
    const delay = reduced.current ? 0 : 700;
    for (let i = from; i <= to; i++) {
      timers.current.push(window.setTimeout(() => setStep(i), (i - from) * delay));
    }
  };

  const run = () => {
    clear();
    setApproved(false);
    setStep(0);
    advanceTo(1, 3); // pause at "approve" for the human
  };

  const approve = () => {
    setApproved(true);
    advanceTo(4, steps.length);
  };

  const reset = () => {
    clear();
    setStep(-1);
    setApproved(false);
  };

  const t = triggers.find((x) => x.id === trigger)!;
  const o = outcomes[trigger];
  const waitingForApproval = step === 3 && !approved;
  const done = step >= steps.length;

  const log: { at: number; text: string }[] = [
    { at: 0, text: `in   ${t.label.toLowerCase()}: "${t.message}"` },
    { at: 1, text: `ai   intent → ${o.intent}` },
    { at: 2, text: `ai   draft → "${o.draft}"` },
    { at: 3, text: approved ? "you  approved draft ✓" : "wait human approval required" },
    { at: 4, text: `sync ${o.record}` },
    { at: 5, text: `ping ${o.notify}` },
  ];

  return (
    <div className="rounded-[12px] border border-rule bg-bg-raised">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-5 py-3">
        <p className="text-label text-fg">Automation flow simulator</p>
        <p className="text-label rounded-full border border-rule px-2.5 py-1 text-fg-muted">
          Experiment · simulated data
        </p>
      </div>

      <div className="grid gap-8 p-5 md:p-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <fieldset>
            <legend className="text-label text-fg-muted">1 · Pick a trigger</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {triggers.map((tr) => {
                const Icon = tr.icon;
                const selected = tr.id === trigger;
                return (
                  <label
                    key={tr.id}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--focus)] ${
                      selected ? "border-green text-fg" : "border-rule text-fg-muted hover:text-fg"
                    }`}
                  >
                    <input
                      type="radio"
                      name="trigger"
                      value={tr.id}
                      checked={selected}
                      onChange={() => {
                        setTrigger(tr.id);
                        reset();
                      }}
                      className="sr-only"
                    />
                    <Icon aria-hidden className="size-4" strokeWidth={1.75} />
                    {tr.label}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <p className="text-label mt-8 text-fg-muted">2 · Incoming</p>
          <blockquote className="mt-3 border-l-2 border-green pl-4 text-lg">“{t.message}”</blockquote>

          <div className="mt-8 flex flex-wrap gap-3">
            {step === -1 || done ? (
              <button
                type="button"
                onClick={run}
                className="inline-flex h-11 items-center gap-2 rounded-[6px] bg-green px-5 font-medium text-navy hover:bg-fg"
              >
                {done ? <RotateCcw aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
                {done ? "Run again" : "Run the flow"}
              </button>
            ) : (
              <button
                type="button"
                onClick={approve}
                disabled={!waitingForApproval}
                className="inline-flex h-11 items-center gap-2 rounded-[6px] bg-green px-5 font-medium text-navy hover:bg-fg disabled:cursor-not-allowed disabled:opacity-40"
              >
                <UserCheck aria-hidden className="size-4" />
                Approve draft
              </button>
            )}
            {step !== -1 && (
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-11 items-center rounded-[6px] border border-rule px-4 text-fg-muted hover:text-fg"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-label="Flow steps">
            {steps.map((s, i) => {
              const state = i < step || done ? "done" : i === step ? "active" : "idle";
              const isApprove = s.key === "approve";
              return (
                <li
                  key={s.key}
                  aria-current={state === "active" ? "step" : undefined}
                  className={`rounded-[6px] border p-3 transition-colors duration-[var(--dur-2)] ${
                    state === "done"
                      ? "border-green/50"
                      : state === "active"
                        ? isApprove
                          ? "border-coral"
                          : "border-green"
                        : "border-rule"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-fg-muted">0{i + 1}</span>
                    {state === "done" && <Check aria-hidden className="size-3.5 text-green" />}
                    {state === "active" && (
                      <span
                        aria-hidden
                        className={`size-2 rounded-full ${isApprove ? "bg-coral" : "bg-green"} motion-safe:animate-pulse`}
                      />
                    )}
                  </div>
                  <p className={`mt-2 font-medium ${state === "idle" ? "text-fg-muted" : "text-fg"}`}>{s.label}</p>
                  <p className="mt-1 text-xs leading-snug text-fg-muted">{s.detail}</p>
                </li>
              );
            })}
          </ol>

          <div
            className="mt-4 min-h-[11rem] rounded-[6px] border border-rule bg-bg p-4 font-mono text-[12.5px] leading-relaxed"
            role="log"
            aria-live="polite"
            aria-label="Flow log"
          >
            {step === -1 ? (
              <p className="text-fg-muted">Press “Run the flow” to see the message move through the system.</p>
            ) : (
              log
                .filter((l) => l.at <= Math.min(step, steps.length - 1))
                .map((l) => (
                  <p
                    key={l.at}
                    className={
                      l.text.startsWith("wait") ? "text-coral" : l.text.startsWith("you") ? "text-green" : "text-fg-muted"
                    }
                  >
                    {l.text}
                  </p>
                ))
            )}
            {done && <p className="mt-2 text-green">done — no message was sent without approval.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
