import { useEffect, useRef } from 'react';

const focusableSelector = [
  'a[href]',
  'button:not(:disabled)',
  'input:not(:disabled)',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export default function useDialogFocus(dialogRef, onClose, closeDisabled, fallbackFocusRef) {
  const returnFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const closeDisabledRef = useRef(closeDisabled);

  useEffect(() => {
    onCloseRef.current = onClose;
    closeDisabledRef.current = closeDisabled;
  }, [onClose, closeDisabled]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    if (!returnFocusRef.current) {
      returnFocusRef.current = document.activeElement;
    }
    const fallbackFocusElement = fallbackFocusRef?.current;
    const getFocusableElements = () => [...dialog.querySelectorAll(focusableSelector)]
      .filter((element) => (
        element.getClientRects().length > 0
        && getComputedStyle(element).visibility !== 'hidden'
      ));
    const firstFocusTarget = dialog.querySelector('[data-dialog-autofocus]')
      || dialog.querySelector('[autofocus]')
      || getFocusableElements()[0]
      || dialog;
    firstFocusTarget.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (!closeDisabledRef.current) onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusableElements = getFocusableElements();
      if (!focusableElements.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];

      if (!dialog.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (!dialog.isConnected) {
        const returnFocusTarget = returnFocusRef.current;
        const restoreTarget = returnFocusTarget?.isConnected
          ? returnFocusTarget
          : fallbackFocusElement;
        returnFocusRef.current = null;

        if (restoreTarget?.isConnected) {
          window.requestAnimationFrame(() => restoreTarget.focus());
        }
      }
    };
  }, [dialogRef, fallbackFocusRef]);
}
