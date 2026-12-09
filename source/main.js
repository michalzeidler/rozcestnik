import { createClient } from "@supabase/supabase-js";

const authButton = document.querySelector("#auth-button");
const authDialog = document.querySelector("#auth-dialog");
const closeButton = document.querySelector("#dialog-close");
const authForm = document.querySelector("#auth-form");
const authSubmit = document.querySelector("#auth-submit");
const signOutButton = document.querySelector("#auth-signout");
const authDescription = document.querySelector("#auth-description");
const authMessage = document.querySelector("#auth-message");

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

let currentUser = null;

function showMessage(message, isError = false) {
  authMessage.textContent = message;
  authMessage.toggleAttribute("role", isError);
  if (isError) authMessage.setAttribute("role", "alert");
}

function updateAuthState(user) {
  currentUser = user;
  authButton.textContent = user ? "Odhlásit se" : "Přihlášení";
  authDescription.textContent = user
    ? `Jste přihlášeni jako ${user.email}.`
    : "Přihlaste se pomocí svého e-mailu a hesla.";
  authForm.hidden = Boolean(user);
  signOutButton.hidden = !user;
}

if (supabase) {
  supabase.auth.getSession().then(({ data, error }) => {
    if (error) {
      showMessage(error.message, true);
      return;
    }
    updateAuthState(data.session?.user ?? null);
  }).catch((error) => {
    showMessage(`Nepodařilo se ověřit přihlášení: ${error.message}`, true);
  });

  supabase.auth.onAuthStateChange((_event, session) => {
    updateAuthState(session?.user ?? null);
  });
}

authButton.addEventListener("click", async () => {
  showMessage("");
  authDialog.showModal();
  if (!supabase) {
    showMessage("Přihlášení zatím není nakonfigurováno.", true);
  }
});

closeButton.addEventListener("click", () => authDialog.close());

authDialog.addEventListener("click", (event) => {
  if (event.target === authDialog) authDialog.close();
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabase) {
    showMessage("Přihlášení zatím není nakonfigurováno.", true);
    return;
  }

  const formData = new FormData(authForm);
  authSubmit.disabled = true;
  showMessage("Přihlašuji…");

  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: formData.get("email"),
      password: formData.get("password"),
    });
    if (error) {
      showMessage(error.message, true);
      return;
    }
    showMessage("Přihlášení proběhlo úspěšně.");
    authDialog.close();
    authForm.reset();
  } catch (error) {
    showMessage(`Přihlášení se nezdařilo: ${error.message}`, true);
  } finally {
    authSubmit.disabled = false;
  }
});

signOutButton.addEventListener("click", async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      showMessage(error.message, true);
      return;
    }
    authDialog.close();
  } catch (error) {
    showMessage(`Odhlášení se nezdařilo: ${error.message}`, true);
  }
});
