export const HELP_DATA_CHANGED_EVENT = "nh:help-data-changed";

export type HelpDataChangeReason =
  | "create"
  | "update"
  | "delete"
  | "offer"
  | "withdraw"
  | "accept"
  | "deny"
  | "resolve"
  | "cancel"
  | "feedback";

export type HelpDataChangeDetail = {
  reason: HelpDataChangeReason;
  helpRequestId?: string;
};

export function notifyHelpDataChanged(detail: HelpDataChangeDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<HelpDataChangeDetail>(HELP_DATA_CHANGED_EVENT, {
      detail,
    }),
  );
}

export function subscribeHelpDataChanged(
  handler: (detail: HelpDataChangeDetail) => void,
): () => void {
  if (typeof window === "undefined") return () => {};

  const listener = (event: Event) => {
    handler((event as CustomEvent<HelpDataChangeDetail>).detail);
  };

  window.addEventListener(HELP_DATA_CHANGED_EVENT, listener);
  return () => window.removeEventListener(HELP_DATA_CHANGED_EVENT, listener);
}
