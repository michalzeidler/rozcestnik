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

const authPanel = document.querySelector("#auth-panel");
const authMessage = document.querySelector("#auth-message");
const loginToggle = document.querySelector("#login-toggle");
const loginForm = document.querySelector("#login-form");
const loginButton = document.querySelector("#login-button");
const authError = document.querySelector("#auth-error");
const authHint = document.querySelector("#auth-hint");
const privateContent = [...document.querySelectorAll(".private-content")];
const userBar = document.querySelector("#user-bar");
const userEmail = document.querySelector("#user-email");
const signoutButton = document.querySelector("#signout-button");
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

function setPrivateContentVisible(visible) {
  privateContent.forEach((element) => {
    element.hidden = !visible;
    const lock = element.querySelector(".lock, .lock-seat");
    if (lock) lock.hidden = visible;
  });
  authHint.hidden = visible;
}

function showSignedIn(session) {
  setPrivateContentVisible(true);
  authPanel.hidden = true;
  loginToggle.hidden = true;
  loginToggle.setAttribute("aria-expanded", "false");
  userBar.hidden = false;
  userEmail.textContent = session.user.email ?? "";
  authError.hidden = true;
}

function showSignedOut(message = "") {
  setPrivateContentVisible(false);
  userBar.hidden = true;
  loginToggle.hidden = false;
  authPanel.hidden = !message;
  loginToggle.setAttribute("aria-expanded", String(Boolean(message)));
  authMessage.textContent = message || "Přihlaste se účtem pro školní aplikace.";
  authError.hidden = true;
}

loginToggle.addEventListener("click", () => {
  authPanel.hidden = !authPanel.hidden;
  loginToggle.setAttribute("aria-expanded", String(!authPanel.hidden));
});

if (!supabaseUrl || !supabaseAnonKey) {
  authMessage.textContent =
    "Aplikace ještě není připojena. Nastavte VITE_SUPABASE_URL a VITE_SUPABASE_ANON_KEY v GitHub Actions variables.";
} else {
  loginForm.hidden = false;
  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storage: cookieStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    authError.hidden = true;
    loginButton.disabled = true;
    loginButton.textContent = "Přihlašuji…";

    const formData = new FormData(loginForm);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    });

    if (error) {
      authError.textContent = error.message;
      authError.hidden = false;
      authPanel.hidden = false;
      loginToggle.setAttribute("aria-expanded", "true");
    }
    loginButton.disabled = false;
    loginButton.textContent = "Přihlásit se";
  });

  signoutButton.addEventListener("click", async () => {
    signoutButton.disabled = true;
    const { error } = await supabase.auth.signOut();
    if (error) {
      authError.textContent = error.message;
      authError.hidden = false;
      authPanel.hidden = false;
    }
    signoutButton.disabled = false;
  });

  void supabase.auth.getSession().then(({ data, error }) => {
    if (error) {
      showSignedOut(`Nepodařilo se ověřit přihlášení: ${error.message}`);
      return;
    }
    if (data.session) showSignedIn(data.session);
    else showSignedOut();
  });

  supabase.auth.onAuthStateChange((_event, session) => {
    if (session) showSignedIn(session);
    else showSignedOut();
  });
}
