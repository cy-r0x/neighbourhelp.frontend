export const HELP_DATA_CHANGED_EVENT = "nh:help-data-changed";
export const NOTIFICATIONS_CHANGED_EVENT = "nh:notifications-changed";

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
  | "feedback"
  | "emergency-report"
  | "report"
  | "moderation";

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
  if (
    detail.reason === "create" ||
    detail.reason === "offer" ||
    detail.reason === "accept" ||
    detail.reason === "feedback"
  ) {
    notifyNotificationsChanged();
  }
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

export function notifyNotificationsChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED_EVENT));
}

export function subscribeNotificationsChanged(handler: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, handler);
  return () =>
    window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, handler);
}
