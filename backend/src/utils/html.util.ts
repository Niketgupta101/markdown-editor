/** Makes text safe to place inside html or svg. */
export const escapeHtml = (text: string) => {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
};
