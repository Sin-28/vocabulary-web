import { useRef, useEffect, type ReactNode } from "react";
export function Field({
  label,
  value,
  set,
  area = false,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  area?: boolean;
}) {
  return (
    <label>
      {label}
      {area ? (
        <textarea value={value} onChange={(e) => set(e.target.value)} />
      ) : (
        <input value={value} onChange={(e) => set(e.target.value)} />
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
