// Lets the browser's password manager save this login (Chrome/Edge show the 🔑 key
// icon and a "Save password?" prompt) and autofill it next time.
//
// The password is saved BY THE BROWSER in its own password manager —
// the website never stores it (not in localStorage, not in cookies).
//
// The number is saved as "+963964576502"; when the browser autofills it,
// the phone field reads the "+963" and picks the right country by itself.
export const saveLoginToBrowser = async ({ mobile, password, name }) => {
  try {
    if (!mobile || !password) return;
    if (typeof window === "undefined" || !("PasswordCredential" in window)) return;
    const credential = new PasswordCredential({
      id: `+${mobile}`,
      password,
      name: name || `+${mobile}`,
    });
    await navigator.credentials.store(credential);
  } catch {
    // Not supported / user dismissed — the normal form autofill still works
  }
};
