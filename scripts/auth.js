import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm";

const SUPABASE_URL = "https://vyrbjbmxtqahtwmnulmu.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_bY3bOq9vLJth_I1HoeH28A_bv6l05YQ";
const AUTH_REDIRECT_URL = "https://ai-sistem.ru/auth/";
const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{2,29}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_SYMBOLS = ["!", "@", "#", "$", "%", "^", "&", "*", "(", ")", "_", "+", "-", "=", "[", "]", "{", "}", ";", "'", ":", "\"", "\\", "|", "<", ">", "?", ",", ".", "/", "`", "~"];

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: "implicit",
  },
});

const modeButtons = [...document.querySelectorAll("[data-auth-mode]")];
const authForm = document.querySelector("#auth-form");
const nameField = document.querySelector("#name-field");
const nameInput = document.querySelector("#full-name");
const usernameField = document.querySelector("#username-field");
const usernameInput = document.querySelector("#username");
const identityInput = document.querySelector("#email");
const identityLabel = document.querySelector("[data-identity-label]");
const passwordInput = document.querySelector("#password");
const passwordHint = document.querySelector("#password-hint");
const passwordConfirmField = document.querySelector("#password-confirm-field");
const passwordConfirmInput = document.querySelector("#password-confirm");
const forgotPasswordButton = document.querySelector("#forgot-password");
const submitButton = document.querySelector("#auth-submit");
const authStatus = document.querySelector("#auth-status");
const authPanel = document.querySelector("#auth-panel");
const signedInPanel = document.querySelector("#signed-in-panel");
const signedInEmail = document.querySelector("#signed-in-email");
const signOutButton = document.querySelector("#sign-out");
const recoveryPanel = document.querySelector("#recovery-panel");
const recoveryForm = document.querySelector("#recovery-form");
const newPasswordInput = document.querySelector("#new-password");
const recoveryStatus = document.querySelector("#recovery-status");

let mode = "login";
let isRecoveryFlow = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";

function setMessage(element, message, kind = "info") {
  element.textContent = message;
  element.dataset.kind = kind;
}

function clearMessages() {
  setMessage(authStatus, "");
  setMessage(recoveryStatus, "");
}

function setMode(nextMode) {
  mode = nextMode;
  modeButtons.forEach((button) => {
    const active = button.dataset.authMode === mode;
    button.setAttribute("aria-pressed", String(active));
  });

  const registering = mode === "register";
  nameField.hidden = !registering;
  usernameField.hidden = !registering;
  passwordConfirmField.hidden = !registering;
  forgotPasswordButton.hidden = registering;
  identityLabel.textContent = registering ? "Электронная почта" : "Электронная почта или логин";
  identityInput.type = registering ? "email" : "text";
  identityInput.autocomplete = registering ? "email" : "username";
  identityInput.placeholder = registering ? "name@example.com" : "Почта или логин";
  identityInput.inputMode = registering ? "email" : "text";
  submitButton.textContent = registering ? "Создать аккаунт" : "Войти";
  passwordInput.autocomplete = registering ? "new-password" : "current-password";
  passwordInput.minLength = registering ? 8 : 0;
  passwordHint.hidden = !registering;
  clearMessages();
}

function showSignedIn(session) {
  authPanel.hidden = true;
  recoveryPanel.hidden = true;
  signedInPanel.hidden = false;
  signedInEmail.textContent = session.user.email || "Аккаунт AI-SISTEM";
}

function showAuth() {
  signedInPanel.hidden = true;
  recoveryPanel.hidden = true;
  authPanel.hidden = false;
}

function showRecovery() {
  authPanel.hidden = true;
  signedInPanel.hidden = true;
  recoveryPanel.hidden = false;
  newPasswordInput.focus();
}

function getPasswordValidationMessage(password) {
  if (password.length < 8) return "Пароль должен содержать не менее 8 символов.";
  if (!/[a-z]/.test(password)) return "Добавьте в пароль хотя бы одну строчную латинскую букву.";
  if (!/[A-Z]/.test(password)) return "Добавьте в пароль хотя бы одну заглавную латинскую букву.";
  if (!/[0-9]/.test(password)) return "Добавьте в пароль хотя бы одну цифру.";
  if (!PASSWORD_SYMBOLS.some((symbol) => password.includes(symbol))) return "Добавьте в пароль хотя бы один спецсимвол (например !, @ или #).";
  return "";
}

function getAuthErrorMessage(error) {
  const message = (error?.message || "").toLowerCase();

  if (message.includes("username_taken") || message.includes("account_usernames_username_key")) {
    return "Этот логин уже занят. Выберите другой.";
  }
  if (message.includes("invalid login credentials") || message.includes("invalid_credentials")) {
    return "Неверная почта или логин либо пароль.";
  }
  if (message.includes("user already registered")) return "Аккаунт с таким адресом уже существует. Попробуйте войти.";
  if (message.includes("email not confirmed")) return "Сначала подтвердите адрес электронной почты по ссылке из письма.";
  if (message.includes("password") && (message.includes("least") || message.includes("short"))) return "Пароль не соответствует минимальным требованиям.";
  if (message.includes("rate limit") || message.includes("too many requests")) return "Слишком много попыток. Подождите и попробуйте снова.";
  if (message.includes("failed to fetch")) return "Не удалось связаться с сервером. Проверьте подключение к интернету.";
  return "Не удалось выполнить запрос. Проверьте данные и попробуйте ещё раз.";
}

document.querySelectorAll("[data-password-toggle]").forEach((button) => {
  const target = document.getElementById(button.dataset.passwordToggle);
  const eyeOpen = button.querySelector("[data-eye-open]");
  const eyeClosed = button.querySelector("[data-eye-closed]");

  button.addEventListener("click", () => {
    const reveal = target.type === "password";
    target.type = reveal ? "text" : "password";
    button.setAttribute("aria-label", reveal ? "Скрыть пароль" : "Показать пароль");
    button.setAttribute("aria-pressed", String(reveal));
    eyeOpen.hidden = reveal;
    eyeClosed.hidden = !reveal;
    target.focus({ preventScroll: true });
  });
});

usernameInput.addEventListener("input", () => {
  usernameInput.value = usernameInput.value.toLowerCase();
});

modeButtons.forEach((button) => {
  button.addEventListener("click", () => setMode(button.dataset.authMode));
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessages();

  const identity = identityInput.value.trim();
  const password = passwordInput.value;

  submitButton.disabled = true;
  submitButton.textContent = mode === "register" ? "Создаём аккаунт…" : "Входим…";

  try {
    if (mode === "register") {
      const fullName = nameInput.value.trim();
      const username = usernameInput.value.trim().toLowerCase();

      if (!fullName) {
        setMessage(authStatus, "Укажите имя.", "error");
        nameInput.focus();
        return;
      }
      if (!USERNAME_PATTERN.test(username)) {
        setMessage(authStatus, "Логин должен содержать 3–30 символов: латинские буквы, цифры, точку, дефис или подчёркивание.", "error");
        usernameInput.focus();
        return;
      }
      if (!EMAIL_PATTERN.test(identity)) {
        setMessage(authStatus, "Введите корректный адрес электронной почты.", "error");
        identityInput.focus();
        return;
      }
      const passwordValidationMessage = getPasswordValidationMessage(password);
      if (passwordValidationMessage) {
        setMessage(authStatus, passwordValidationMessage, "error");
        passwordInput.focus();
        return;
      }
      if (password !== passwordConfirmInput.value) {
        setMessage(authStatus, "Пароли не совпадают.", "error");
        passwordConfirmInput.focus();
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email: identity,
        password,
        options: {
          data: { full_name: fullName, username },
          emailRedirectTo: AUTH_REDIRECT_URL,
        },
      });

      if (error) {
        setMessage(authStatus, getAuthErrorMessage(error), "error");
        return;
      }

      if (data.session) {
        showSignedIn(data.session);
        return;
      }

      setMessage(authStatus, "Если адрес можно зарегистрировать, на него придёт письмо со ссылкой для подтверждения. Проверьте почту, чтобы завершить регистрацию.", "success");
      authForm.reset();
      return;
    }

    if (identity.includes("@")) {
      if (!EMAIL_PATTERN.test(identity)) {
        setMessage(authStatus, "Введите корректный адрес электронной почты или логин.", "error");
        identityInput.focus();
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({ email: identity, password });
      if (error) {
        setMessage(authStatus, getAuthErrorMessage(error), "error");
        return;
      }

      showSignedIn(data.session);
      return;
    }

    const username = identity.toLowerCase();
    if (!USERNAME_PATTERN.test(username)) {
      setMessage(authStatus, "Введите корректную почту или логин (3–30 символов).", "error");
      identityInput.focus();
      return;
    }

    const response = await fetch(SUPABASE_URL + "/functions/v1/username-sign-in", {
      method: "POST",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result?.session?.access_token || !result?.session?.refresh_token) {
      setMessage(authStatus, response.status === 503
        ? "Сервис входа по логину временно недоступен. Попробуйте позже."
        : "Неверная почта или логин либо пароль.", "error");
      return;
    }

    const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
      access_token: result.session.access_token,
      refresh_token: result.session.refresh_token,
    });

    if (sessionError) {
      setMessage(authStatus, getAuthErrorMessage(sessionError), "error");
      return;
    }

    showSignedIn(sessionData.session);
  } catch {
    setMessage(authStatus, "Не удалось связаться с сервером. Проверьте подключение и попробуйте ещё раз.", "error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = mode === "register" ? "Создать аккаунт" : "Войти";
  }
});

forgotPasswordButton.addEventListener("click", async () => {
  clearMessages();
  const email = identityInput.value.trim();

  if (!EMAIL_PATTERN.test(email)) {
    setMessage(authStatus, "Для восстановления пароля введите адрес электронной почты.", "error");
    identityInput.focus();
    return;
  }

  forgotPasswordButton.disabled = true;
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: AUTH_REDIRECT_URL,
    });

    if (error) {
      setMessage(authStatus, getAuthErrorMessage(error), "error");
      return;
    }

    setMessage(authStatus, "Если аккаунт с таким адресом существует, на почту придёт письмо для сброса пароля.", "success");
  } catch {
    setMessage(authStatus, "Не удалось связаться с сервером. Попробуйте ещё раз.", "error");
  } finally {
    forgotPasswordButton.disabled = false;
  }
});

recoveryForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setMessage(recoveryStatus, "");

  const password = newPasswordInput.value;
  const passwordValidationMessage = getPasswordValidationMessage(password);
  if (passwordValidationMessage) {
    setMessage(recoveryStatus, passwordValidationMessage, "error");
    newPasswordInput.focus();
    return;
  }

  const recoverySubmit = recoveryForm.querySelector('button[type="submit"]');
  recoverySubmit.disabled = true;
  try {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setMessage(recoveryStatus, getAuthErrorMessage(error), "error");
      return;
    }

    isRecoveryFlow = false;
    recoveryForm.reset();
    setMessage(recoveryStatus, "Пароль обновлён. Теперь вы можете пользоваться аккаунтом.", "success");
    const { data } = await supabase.auth.getSession();
    if (data.session) showSignedIn(data.session);
  } catch {
    setMessage(recoveryStatus, "Не удалось связаться с сервером. Попробуйте ещё раз.", "error");
  } finally {
    recoverySubmit.disabled = false;
  }
});

signOutButton.addEventListener("click", async () => {
  signOutButton.disabled = true;
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      setMessage(authStatus, getAuthErrorMessage(error), "error");
      showAuth();
      return;
    }

    showAuth();
    setMode("login");
    authForm.reset();
    setMessage(authStatus, "Вы вышли из аккаунта.", "success");
  } catch {
    setMessage(authStatus, "Не удалось связаться с сервером. Попробуйте ещё раз.", "error");
  } finally {
    signOutButton.disabled = false;
  }
});

supabase.auth.onAuthStateChange((event, session) => {
  if (event === "PASSWORD_RECOVERY") {
    isRecoveryFlow = true;
    showRecovery();
    return;
  }

  if (session && !isRecoveryFlow) {
    showSignedIn(session);
    return;
  }

  if (!session && !isRecoveryFlow) {
    showAuth();
  }
});

const { data: sessionData } = await supabase.auth.getSession();
if (isRecoveryFlow) {
  showRecovery();
} else if (sessionData.session) {
  showSignedIn(sessionData.session);
} else {
  showAuth();
  setMode("login");
}
