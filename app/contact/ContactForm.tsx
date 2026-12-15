'use client';

import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type InvalidEvent,
} from 'react';
import { getFieldValidationMessage, mergeDescribedBy } from '@/lib/form-validation';
import './contact-form.css';

type FieldName = 'name' | 'email' | 'subject' | 'message';
type FormControl = HTMLInputElement | HTMLTextAreaElement;

const FIELD_LABEL_PREFIX: Record<FieldName, string> = {
  name: 'Name: ',
  email: 'Email: ',
  subject: 'Subject: ',
  message: 'Message: ',
};

const INITIAL_ERROR_STATE: Record<FieldName, boolean> = {
  name: false,
  email: false,
  subject: false,
  message: false,
};

const INITIAL_MESSAGES: Record<FieldName, string> = {
  name: getFieldValidationMessage('name', {
    valueMissing: true,
    typeMismatch: false,
    tooShort: false,
  }),
  email: getFieldValidationMessage('email', {
    valueMissing: true,
    typeMismatch: false,
    tooShort: false,
  }),
  subject: getFieldValidationMessage('subject', {
    valueMissing: true,
    typeMismatch: false,
    tooShort: false,
  }),
  message: getFieldValidationMessage('message', {
    valueMissing: true,
    typeMismatch: false,
    tooShort: false,
  }),
};

export function ContactForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [invalidFields, setInvalidFields] = useState<Record<FieldName, boolean>>(
    INITIAL_ERROR_STATE,
  );
  const [errorMessages, setErrorMessages] = useState<Record<FieldName, string>>(INITIAL_MESSAGES);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const interactedRef = useRef<Record<FieldName, boolean>>({
    name: false,
    email: false,
    subject: false,
    message: false,
  });
  const blurredRef = useRef<Record<FieldName, boolean>>({
    name: false,
    email: false,
    subject: false,
    message: false,
  });
  const announcedFieldRef = useRef<FieldName | null>(null);
  const announcedRef = useRef<Record<FieldName, boolean>>({
    name: false,
    email: false,
    subject: false,
    message: false,
  });
  const announceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const supportsUserInvalidRef = useRef<boolean | null>(null);

  useEffect(() => {
    supportsUserInvalidRef.current =
      typeof window !== 'undefined' &&
      typeof window.CSS?.supports === 'function' &&
      window.CSS.supports('selector(:user-invalid)');

    return () => {
      if (announceTimerRef.current) {
        clearTimeout(announceTimerRef.current);
      }
    };
  }, []);

  const scheduleAnnouncement = (field: FieldName, message: string) => {
    if (announceTimerRef.current) {
      clearTimeout(announceTimerRef.current);
    }
    announcedFieldRef.current = field;
    setLiveAnnouncement('');
    // Delay slightly so announcement does not collide with focus moving to the next field
    announceTimerRef.current = setTimeout(() => {
      setLiveAnnouncement(`${FIELD_LABEL_PREFIX[field]}${message}`);
    }, 500);
  };

  const clearAnnouncementIfField = (field: FieldName) => {
    if (announcedFieldRef.current === field) {
      if (announceTimerRef.current) {
        clearTimeout(announceTimerRef.current);
      }
      announcedFieldRef.current = null;
      setLiveAnnouncement('');
    }
  };

  const syncControlState = (
    field: FieldName,
    control: FormControl,
    shouldAnnounce: boolean,
  ) => {
    const usesNativeUserInvalid = supportsUserInvalidRef.current ?? true;
    const isInvalid = usesNativeUserInvalid
      ? control.matches(':user-invalid')
      : !control.validity.valid;

    if (!usesNativeUserInvalid) {
      control.classList.toggle('user-invalid-fallback', isInvalid);
      control.classList.toggle('user-valid-fallback', !isInvalid);
    }

    const message = getFieldValidationMessage(field, control.validity);
    setErrorMessages((prev) => (prev[field] === message ? prev : { ...prev, [field]: message }));
    setInvalidFields((prev) =>
      prev[field] === isInvalid ? prev : { ...prev, [field]: isInvalid },
    );

    if (isInvalid && shouldAnnounce && !announcedRef.current[field]) {
      announcedRef.current[field] = true;
      scheduleAnnouncement(field, message);
    } else if (!isInvalid) {
      announcedRef.current[field] = false;
      clearAnnouncementIfField(field);
    }
  };

  const handleFieldBlur = (field: FieldName, event: FocusEvent<FormControl>) => {
    blurredRef.current[field] = true;
    const usesNativeUserInvalid = supportsUserInvalidRef.current ?? true;
    if (!usesNativeUserInvalid && !interactedRef.current[field]) {
      return;
    }
    syncControlState(field, event.currentTarget, true);
  };

  const handleFieldInput = (field: FieldName, event: FormEvent<FormControl>) => {
    interactedRef.current[field] = true;
    if (invalidFields[field] || blurredRef.current[field]) {
      syncControlState(field, event.currentTarget, false);
    }
  };

  const handleFieldInvalid = (field: FieldName, event: InvalidEvent<FormControl>) => {
    interactedRef.current[field] = true;
    blurredRef.current[field] = true;
    announcedRef.current[field] = true;
    syncControlState(field, event.currentTarget, false);
  };

  const resetValidationState = (form: HTMLFormElement) => {
    interactedRef.current = {
      name: false,
      email: false,
      subject: false,
      message: false,
    };
    blurredRef.current = {
      name: false,
      email: false,
      subject: false,
      message: false,
    };
    announcedRef.current = {
      name: false,
      email: false,
      subject: false,
      message: false,
    };
    setInvalidFields(INITIAL_ERROR_STATE);
    setErrorMessages(INITIAL_MESSAGES);
    setLiveAnnouncement('');
    announcedFieldRef.current = null;

    for (const element of Array.from(form.elements)) {
      element.classList.remove('user-invalid-fallback', 'user-valid-fallback');
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setIsLoading(true);
    setSubmitStatus('idle');

    const formData = new FormData(form);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      subject: formData.get('subject'),
      message: formData.get('message'),
      website: formData.get('website'),
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      setSubmitStatus('success');
      form.reset();
      resetValidationState(form);
    } catch (error) {
      console.error('Error sending message:', error);
      setSubmitStatus('error');
    } finally {
      setIsLoading(false);
    }
  };

  const inputBaseClass =
    'contact-field w-full rounded-md border border-gray-300 bg-white px-4 py-2 text-gray-900 focus-visible:border-blue-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div aria-live="polite" className="sr-only">
        {liveAnnouncement}
      </div>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div>
        <label
          htmlFor="name"
          className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Name <span aria-hidden="true" className="text-red-600 dark:text-red-400">*</span>
        </label>
        <input
          type="text"
          id="name"
          name="name"
          autoComplete="name"
          enterKeyHint="next"
          className={inputBaseClass}
          required
          disabled={isLoading}
          aria-invalid={invalidFields.name ? 'true' : 'false'}
          aria-describedby={mergeDescribedBy(undefined, 'name-error', invalidFields.name)}
          data-error="name-error"
          onBlur={(event) => handleFieldBlur('name', event)}
          onInput={(event) => handleFieldInput('name', event)}
          onInvalid={(event) => handleFieldInvalid('name', event)}
        />
        <p
          id="name-error"
          className="contact-field-error mt-1 items-center gap-1.5 text-sm text-red-600 dark:text-red-400"
        >
          <span role="img" aria-label="Error">
            ⚠
          </span>
          <span>{errorMessages.name}</span>
        </p>
      </div>

      <div>
        <label
          htmlFor="email"
          className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Email <span aria-hidden="true" className="text-red-600 dark:text-red-400">*</span>
        </label>
        <span id="email-hint" className="mb-1 block text-xs text-muted">
          Format: you@example.com
        </span>
        <input
          type="email"
          id="email"
          name="email"
          inputMode="email"
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="next"
          className={inputBaseClass}
          required
          disabled={isLoading}
          aria-invalid={invalidFields.email ? 'true' : 'false'}
          aria-describedby={mergeDescribedBy('email-hint', 'email-error', invalidFields.email)}
          data-error="email-error"
          onBlur={(event) => handleFieldBlur('email', event)}
          onInput={(event) => handleFieldInput('email', event)}
          onInvalid={(event) => handleFieldInvalid('email', event)}
        />
        <p
          id="email-error"
          className="contact-field-error mt-1 items-center gap-1.5 text-sm text-red-600 dark:text-red-400"
        >
          <span role="img" aria-label="Error">
            ⚠
          </span>
          <span>{errorMessages.email}</span>
        </p>
      </div>

      <div>
        <label
          htmlFor="subject"
          className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Subject <span aria-hidden="true" className="text-red-600 dark:text-red-400">*</span>
        </label>
        <input
          type="text"
          id="subject"
          name="subject"
          enterKeyHint="next"
          className={inputBaseClass}
          required
          disabled={isLoading}
          aria-invalid={invalidFields.subject ? 'true' : 'false'}
          aria-describedby={mergeDescribedBy(undefined, 'subject-error', invalidFields.subject)}
          data-error="subject-error"
          onBlur={(event) => handleFieldBlur('subject', event)}
          onInput={(event) => handleFieldInput('subject', event)}
          onInvalid={(event) => handleFieldInvalid('subject', event)}
        />
        <p
          id="subject-error"
          className="contact-field-error mt-1 items-center gap-1.5 text-sm text-red-600 dark:text-red-400"
        >
          <span role="img" aria-label="Error">
            ⚠
          </span>
          <span>{errorMessages.subject}</span>
        </p>
      </div>

      <div>
        <label
          htmlFor="message"
          className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Message <span aria-hidden="true" className="text-red-600 dark:text-red-400">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          className={`${inputBaseClass} contact-textarea`}
          required
          disabled={isLoading}
          aria-invalid={invalidFields.message ? 'true' : 'false'}
          aria-describedby={mergeDescribedBy(undefined, 'message-error', invalidFields.message)}
          data-error="message-error"
          onBlur={(event) => handleFieldBlur('message', event)}
          onInput={(event) => handleFieldInput('message', event)}
          onInvalid={(event) => handleFieldInvalid('message', event)}
        />
        <p
          id="message-error"
          className="contact-field-error mt-1 items-center gap-1.5 text-sm text-red-600 dark:text-red-400"
        >
          <span role="img" aria-label="Error">
            ⚠
          </span>
          <span>{errorMessages.message}</span>
        </p>
      </div>

      {submitStatus === 'success' && (
        <div role="status" aria-live="polite" className="text-sm text-green-600 dark:text-green-400">
          Message sent successfully! We&apos;ll get back to you soon.
        </div>
      )}

      {submitStatus === 'error' && (
        <div role="alert" className="text-sm text-red-600 dark:text-red-400">
          Failed to send message. Please try again or email us directly.
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className={`w-full rounded-md px-4 py-2.5 font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
          isLoading
            ? 'cursor-not-allowed bg-gray-400 text-white dark:bg-gray-600'
            : 'bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600'
        }`}
      >
        {isLoading ? 'Sending...' : 'Send Message'}
      </button>
    </form>
  );
}
