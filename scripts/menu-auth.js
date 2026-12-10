import { supabase } from "./supabase-client.js";

const profileItem = document.querySelector("[data-auth-only]");
const signInItem = document.querySelector("[data-signed-out-only]");
const signOutButton = document.querySelector("[data-signout]");
const statusMessage = document.querySelector("[data-auth-status]");

function renderAuthState(session) {
  const signedIn = Boolean(session?.user);
  if (profileItem) profileItem.hidden = !signedIn;
  if (signInItem) signInItem.hidden = signedIn;
  if (signOutButton) signOutButton.hidden = !signedIn;
}

supabase.auth.onAuthStateChange((_event, session) => {
  renderAuthState(session);
});

try {
  const { data, error } = await supabase.auth.getSession();
  if (!error) renderAuthState(data.session);
} catch {
  // Keep the sign-in entry visible if session lookup is temporarily unavailable.
}

signOutButton?.addEventListener("click", async () => {
  if (!statusMessage || !signOutButton) return;
  signOutButton.disabled = true;
  statusMessage.hidden = true;
  statusMessage.textContent = "";

  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    renderAuthState(null);
  } catch {
    statusMessage.textContent = "Не удалось выйти из аккаунта. Попробуйте ещё раз.";
    statusMessage.hidden = false;
  } finally {
    signOutButton.disabled = false;
  }
});
