import { useRef, useEffect, type ReactNode } from "react";
export function Field({
  label,
  value,
  set,
  area = false,
  placeholder,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  area?: boolean;
  placeholder?: string;
}) {
  return (
    <label>
      {label}
      {area ? (
        <textarea
          placeholder={placeholder}
          value={value}
          onChange={(e) => set(e.target.value)}
        />
      ) : (
        <input
          placeholder={placeholder}
          value={value}
          onChange={(e) => set(e.target.value)}
        />
      )}
    </label>
  );
}
export function Select({
  label,
  value,
  set,
  options,
  disabled = false,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  options: string[];
  disabled?: boolean;
}) {
  return (
    <select
      disabled={disabled}
      aria-label={label}
      value={value}
      onChange={(e) => set(e.target.value)}
    >
      {options.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  );
}
export function Modal({
  title,
  en = false,
  close,
  children,
}: {
  title: string;
  en?: boolean;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    const previous = document.activeElement;
    d.showModal();
    d.querySelector<HTMLElement>("input,select")?.focus();
    return () => {
      d.close();
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <h2>{title}</h2>
        <button onClick={close}>{en ? "Cancel" : "취소"}</button>
      </header>
      {children}
    </dialog>
  );
}

const paths = {
  plus: "M12 5v14M5 12h14",
  book: "M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14",
  moon: "M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function Brand({ demo = false }: { demo?: boolean }) {
  return (
    <strong className="brand">
      <img alt="" src="/icon.svg" width="40" height="40" />
      <span>
        SinVocab<small>{demo ? "Wordbook · Demo" : "Wordbook"}</small>
      </span>
    </strong>
  );
}
