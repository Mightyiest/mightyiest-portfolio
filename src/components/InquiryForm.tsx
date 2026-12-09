import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { CONTACT_FORM_CONFIG } from '../config/contactForm';

const PROJECT_TYPES = [
  '3D & MOTION',
  'GENAI COMMERCIAL',
  'GRAPHIC DESIGN',
  'SOFTWARE / WEB',
  'COLLABORATION',
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];

export interface InquiryPrefill {
  projectType: ProjectType;
  briefStarter?: string;
  token: number;
}

type SubmitStatus = 'idle' | 'submitting' | 'submitted';

export const InquiryForm: React.FC<{ prefill?: InquiryPrefill | null }> = ({ prefill }) => {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [projectType, setProjectType] = useState<ProjectType>('3D & MOTION');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [configNotice, setConfigNotice] = useState(false);

  const submittingRef = useRef(false);
  const fallbackTimerRef = useRef<number | null>(null);
  const briefInputRef = useRef<HTMLTextAreaElement>(null);

  const { viewformUrl, formResponseUrl, fields } = CONTACT_FORM_CONFIG;
  const isConfigured = Boolean(
    formResponseUrl &&
      fields.name &&
      fields.contact &&
      fields.projectType &&
      fields.message
  );

  const clearTimer = () => {
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimer();
  }, []);

  useEffect(() => {
    if (!prefill) return;
    setProjectType(prefill.projectType);
    setStatus((prev) => (prev === 'submitted' ? 'idle' : prev));
    if (prefill.briefStarter) {
      setMessage((prev) => (prev.trim().length === 0 ? prefill.briefStarter! : prev));
    }
    const focusTimer = window.setTimeout(() => {
      briefInputRef.current?.focus({ preventScroll: true });
    }, 450);
    return () => window.clearTimeout(focusTimer);
  }, [prefill?.token]);

  const finalizeSubmission = () => {
    clearTimer();
    submittingRef.current = false;
    setStatus('submitted');
  };

  const handleIframeLoad = () => {
    if (!submittingRef.current) return;
    finalizeSubmission();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    setConfigNotice(false);

    if (honeypot.trim().length > 0) {
      e.preventDefault();
      setStatus('submitted');
      return;
    }

    if (!isConfigured) {
      e.preventDefault();
      setConfigNotice(true);
      return;
    }

    submittingRef.current = true;
    setStatus('submitting');
    clearTimer();
    fallbackTimerRef.current = window.setTimeout(() => {
      if (submittingRef.current) {
        finalizeSubmission();
      }
    }, 1800);
  };

  const handleReset = () => {
    clearTimer();
    submittingRef.current = false;
    setName('');
    setContact('');
    setProjectType('3D & MOTION');
    setMessage('');
    setHoneypot('');
    setConfigNotice(false);
    setStatus('idle');
  };

  return (
    <div className="w-full max-w-xl border border-white/15 bg-black p-5 text-left sm:p-7">
      <iframe
        name="mightyiest-inquiry-sink"
        title="Inquiry submission target"
        onLoad={handleIframeLoad}
        className="hidden"
      />

      {status === 'submitted' ? (
        <div className="flex flex-col items-center py-8 text-center">
          <div className="flex h-10 w-10 items-center justify-center border border-white/40 bg-black text-white">
            <Check className="h-4 w-4" />
          </div>
          <p className="mt-5 font-mono text-xs tracking-[0.22em] text-white uppercase">
            INQUIRY RECEIVED — NEIL WILL REACH OUT DIRECTLY
          </p>
          <p className="mt-2 max-w-md font-sans text-sm text-[#8E8E93]">
            Your brief has been logged for review. Expect a direct response at the email or handle
            you provided.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-7 border border-white/30 bg-black px-5 py-2.5 font-mono text-[10px] tracking-[0.22em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
          >
            SEND ANOTHER INQUIRY
          </button>
        </div>
      ) : (
        <form
          method="POST"
          action={isConfigured ? formResponseUrl : undefined}
          target="mightyiest-inquiry-sink"
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          {/* Mapped Google Form entry fields */}
          {isConfigured && (
            <>
              <input type="hidden" name={fields.name} value={name.trim()} />
              <input type="hidden" name={fields.contact} value={contact.trim()} />
              <input type="hidden" name={fields.projectType} value={projectType} />
              <input type="hidden" name={fields.message} value={message.trim()} />
            </>
          )}

          {/* Honeypot field */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="sr-only hidden"
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="inquiry-name"
                className="mb-2 block font-mono text-[10px] tracking-[0.22em] text-[#8E8E93] uppercase"
              >
                NAME
              </label>
              <input
                id="inquiry-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-none border border-white/15 bg-black px-3.5 py-2.5 font-sans text-sm text-white placeholder:text-[#626268] focus:border-white focus:ring-1 focus:ring-white/60 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="inquiry-contact"
                className="mb-2 block font-mono text-[10px] tracking-[0.22em] text-[#8E8E93] uppercase"
              >
                YOUR EMAIL OR SOCIAL HANDLE
              </label>
              <input
                id="inquiry-contact"
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="you@domain.com or @handle"
                className="w-full rounded-none border border-white/15 bg-black px-3.5 py-2.5 font-sans text-sm text-white placeholder:text-[#626268] focus:border-white focus:ring-1 focus:ring-white/60 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <span
              id="inquiry-project-type-label"
              className="mb-2.5 block font-mono text-[10px] tracking-[0.22em] text-[#8E8E93] uppercase"
            >
              PROJECT TYPE
            </span>
            <div
              role="group"
              aria-labelledby="inquiry-project-type-label"
              className="flex flex-wrap gap-2"
            >
              {PROJECT_TYPES.map((option) => {
                const selected = projectType === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setProjectType(option)}
                    className={`rounded-none border px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                      selected
                        ? 'border-white bg-white text-black'
                        : 'border-white/15 bg-black text-[#A6A6AB] hover:border-white/50 hover:text-white'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="inquiry-brief"
              className="mb-2 block font-mono text-[10px] tracking-[0.22em] text-[#8E8E93] uppercase"
            >
              PROJECT BRIEF
            </label>
            <textarea
              ref={briefInputRef}
              id="inquiry-brief"
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Scope, timeline, deliverables, or collaboration note..."
              className="w-full resize-y rounded-none border border-white/15 bg-black px-3.5 py-2.5 font-sans text-sm leading-relaxed text-white placeholder:text-[#626268] focus:border-white focus:ring-1 focus:ring-white/60 focus:outline-none"
            />
          </div>

          {configNotice && (
            <p className="border border-white/15 bg-[#050505] px-3.5 py-2.5 font-mono text-[10px] tracking-[0.18em] text-[#A6A6AB] uppercase">
              INQUIRY ENDPOINT PENDING LIVE FORM ID CONFIGURATION.
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <button
              type="submit"
              disabled={status === 'submitting'}
              data-cursor="SEND"
              className="rounded-none border border-white bg-white px-6 py-3 font-mono text-[11px] tracking-[0.22em] text-black uppercase transition-colors hover:bg-transparent hover:text-white disabled:opacity-50"
            >
              {status === 'submitting' ? 'TRANSMITTING...' : 'SEND INQUIRY'}
            </button>

            {viewformUrl && (
              <a
                href={viewformUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.2em] text-[#8E8E93] uppercase transition-colors hover:text-white"
              >
                <span>OPEN GOOGLE FORM</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
          </div>
        </form>
      )}
    </div>
  );
};
