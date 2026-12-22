"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  className: string;
  label: string;
  dismiss?: () => void;
};

// Close before React removes the dialog so the browser can restore the trigger's focus.
export function useModalRef() {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return ref;
}

// The editor only closes through its own actions so Escape cannot discard a draft.
export function ModalLayer({ children, className, label, dismiss }: Props) {
  const ref = useModalRef();
  return (
    <dialog
      ref={ref}
      className={`modal-layer ${className}`}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        dismiss?.();
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) dismiss?.();
      }}
    >
      {children}
    </dialog>
  );
}
