import { createClient } from "@supabase/supabase-js";

const COOKIE_AGE_SECONDS = 60 * 60 * 24 * 365;
const COOKIE_CHUNK_SIZE = 3000;

function cookieOptions(maxAge) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  return `; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

function readCookie(name) {
  const prefix = `${name}=`;
  const cookie = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(prefix));
  return cookie ? cookie.slice(prefix.length) : null;
}

function writeCookie(name, value, maxAge = COOKIE_AGE_SECONDS) {
  document.cookie = `${name}=${value}${cookieOptions(maxAge)}`;
}

const cookieStorage = {
  getItem(key) {
    const countValue = readCookie(`${key}-chunks`);
    if (!countValue) return null;

    const count = Number.parseInt(countValue, 10);
    if (!Number.isInteger(count) || count < 1 || count > 100) return null;

    let encoded = "";
    for (let index = 0; index < count; index += 1) {
      const chunk = readCookie(`${key}-${index}`);
      if (chunk === null) return null;
      encoded += chunk;
    }

    try {
      return decodeURIComponent(encoded);
    } catch {
      return null;
    }
  },

  setItem(key, value) {
    this.removeItem(key);
    const encoded = encodeURIComponent(value);
    const count = Math.ceil(encoded.length / COOKIE_CHUNK_SIZE);

    for (let index = 0; index < count; index += 1) {
      const start = index * COOKIE_CHUNK_SIZE;
      writeCookie(
        `${key}-${index}`,
        encoded.slice(start, start + COOKIE_CHUNK_SIZE),
      );
    }
    writeCookie(`${key}-chunks`, String(count));
  },

  removeItem(key) {
    const countValue = readCookie(`${key}-chunks`);
    const count = Number.parseInt(countValue ?? "0", 10);
    if (Number.isInteger(count) && count > 0 && count <= 100) {
      for (let index = 0; index < count; index += 1) {
        writeCookie(`${key}-${index}`, "", 0);
      }
    }
    writeCookie(`${key}-chunks`, "", 0);
  },
};

const authToggle = document.querySelector("#auth-toggle");
const authDialog = document.querySelector("#auth-dialog");
const authClose = document.querySelector("#auth-close");
const authUser = document.querySelector("#auth-user");
const authError = document.querySelector("#auth-error");
const loginForm = document.querySelector("#login-form");
const loginButton = document.querySelector("#login-button");
const signoutButton = document.querySelector("#signout-button");
const lockIcons = document.querySelectorAll("[data-lock]");
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

function showAuthError(message) {
  authError.textContent = message;
  authError.hidden = false;
}

function updateAuthState(session) {
  const signedIn = Boolean(session);
  authToggle.textContent = signedIn ? "Přihlášeno" : "Přihlásit se";
  authUser.textContent = signedIn
    ? `Přihlášen/a: ${session.user.email ?? ""}`
    : "";
  authUser.hidden = !signedIn;
  loginForm.hidden = signedIn;
  signoutButton.hidden = !signedIn;

  for (const icon of lockIcons) {
    const shackle = icon.querySelector("[data-lock-shackle]");
    icon.classList.toggle("is-unlocked", signedIn);
    icon.setAttribute(
      "aria-label",
      signedIn ? "Odemčeno po přihlášení" : "Vyžaduje přihlášení",
    );
    shackle.setAttribute(
      "d",
      signedIn ? "M8 10V7a4 4 0 0 1 8 0v1" : "M8 10V7a4 4 0 0 1 8 0v3",
    );
  }
}

let supabase = null;
let authConfigurationError =
  "Přihlášení není nakonfigurováno. Nastavte VITE_SUPABASE_URL a VITE_SUPABASE_ANON_KEY v GitHub Actions variables.";

if (supabaseUrl && supabaseAnonKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: cookieStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
    supabase.auth.onAuthStateChange((_event, session) => {
      updateAuthState(session);
    });
    authConfigurationError = "";
  } catch (error) {
    supabase = null;
    authConfigurationError =
      error instanceof Error ? error.message : "Neplatné nastavení přihlášení.";
  }
}

if (!supabase) {
  updateAuthState(null);
}

authToggle.addEventListener("click", () => {
  authError.hidden = true;
  if (!supabase) {
    loginForm.hidden = true;
    showAuthError(authConfigurationError);
  }
  authDialog.showModal();
});

authClose.addEventListener("click", () => {
  authDialog.close();
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  authError.hidden = true;
  if (!supabase) {
    showAuthError(authConfigurationError);
    return;
  }

  loginButton.disabled = true;
  loginButton.textContent = "Přihlašuji…";

  const formData = new FormData(loginForm);
  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    });
    if (error) {
      showAuthError(error.message);
    } else {
      loginForm.reset();
      authDialog.close();
    }
  } catch (error) {
    showAuthError(
      error instanceof Error ? error.message : "Nepodařilo se přihlásit.",
    );
  } finally {
    loginButton.disabled = false;
    loginButton.textContent = "Přihlásit se";
  }
});

signoutButton.addEventListener("click", async () => {
  if (!supabase) return;

  signoutButton.disabled = true;
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      showAuthError(error.message);
    } else {
      authDialog.close();
    }
  } catch (error) {
    showAuthError(
      error instanceof Error ? error.message : "Nepodařilo se odhlásit.",
    );
  } finally {
    signoutButton.disabled = false;
  }
});
