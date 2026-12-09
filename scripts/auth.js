import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm";

const SUPABASE_URL = "https://vyrbjbmxtqahtwmnulmu.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_bY3bOq9vLJth_I1HoeH28A_bv6l05YQ";
const AUTH_REDIRECT_URL = "https://ai-sistem.ru/auth/";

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
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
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
  nameField.hidden = mode !== "register";
  passwordConfirmField.hidden = mode !== "register";
  forgotPasswordButton.hidden = mode !== "login";
  submitButton.textContent = mode === "register" ? "Создать аккаунт" : "Войти";
  passwordInput.autocomplete = mode === "register" ? "new-password" : "current-password";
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

function getAuthErrorMessage(error) {
  const message = (error?.message || "").toLowerCase();

  if (message.includes("invalid login credentials")) return "Неверный адрес электронной почты или пароль.";
  if (message.includes("user already registered")) return "Аккаунт с таким адресом уже существует. Попробуйте войти.";
  if (message.includes("email not confirmed")) return "Сначала подтвердите адрес электронной почты по ссылке из письма.";
  if (message.includes("password") && (message.includes("least") || message.includes("short"))) return "Пароль не соответствует минимальным требованиям.";
  if (message.includes("rate limit") || message.includes("too many requests")) return "Слишком много попыток. Подождите и попробуйте снова.";
  if (message.includes("failed to fetch")) return "Не удалось связаться с сервером. Проверьте подключение к интернету.";
  return "Не удалось выполнить запрос. Проверьте данные и попробуйте ещё раз.";
}

modeButtons.forEach((button) => {
  button.addEventListener("click", () => setMode(button.dataset.authMode));
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessages();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (mode === "register") {
    const fullName = nameInput.value.trim();
    if (!fullName) {
      setMessage(authStatus, "Укажите имя.", "error");
      nameInput.focus();
      return;
    }
    if (password !== passwordConfirmInput.value) {
      setMessage(authStatus, "Пароли не совпадают.", "error");
      passwordConfirmInput.focus();
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Создаём аккаунт…";

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: AUTH_REDIRECT_URL,
      },
    });

    submitButton.disabled = false;
    submitButton.textContent = "Создать аккаунт";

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

  submitButton.disabled = true;
  submitButton.textContent = "Входим…";

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  submitButton.disabled = false;
  submitButton.textContent = "Войти";

  if (error) {
    setMessage(authStatus, getAuthErrorMessage(error), "error");
    return;
  }

  showSignedIn(data.session);
});

forgotPasswordButton.addEventListener("click", async () => {
  clearMessages();
  const email = emailInput.value.trim();

  if (!email) {
    setMessage(authStatus, "Сначала укажите адрес электронной почты.", "error");
    emailInput.focus();
    return;
  }

  forgotPasswordButton.disabled = true;
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: AUTH_REDIRECT_URL,
  });
  forgotPasswordButton.disabled = false;

  if (error) {
    setMessage(authStatus, getAuthErrorMessage(error), "error");
    return;
  }

  setMessage(authStatus, "Если аккаунт с таким адресом существует, на почту придёт письмо для сброса пароля.", "success");
});

recoveryForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setMessage(recoveryStatus, "");

  const password = newPasswordInput.value;
  if (password.length < 8) {
    setMessage(recoveryStatus, "Пароль должен содержать не менее 8 символов.", "error");
    return;
  }

  const recoverySubmit = recoveryForm.querySelector('button[type="submit"]');
  recoverySubmit.disabled = true;
  const { error } = await supabase.auth.updateUser({ password });
  recoverySubmit.disabled = false;

  if (error) {
    setMessage(recoveryStatus, getAuthErrorMessage(error), "error");
    return;
  }

  isRecoveryFlow = false;
  recoveryForm.reset();
  setMessage(recoveryStatus, "Пароль обновлён. Теперь вы можете пользоваться аккаунтом.", "success");
  const { data } = await supabase.auth.getSession();
  if (data.session) showSignedIn(data.session);
});

signOutButton.addEventListener("click", async () => {
  signOutButton.disabled = true;
  const { error } = await supabase.auth.signOut();
  signOutButton.disabled = false;

  if (error) {
    setMessage(authStatus, getAuthErrorMessage(error), "error");
    showAuth();
    return;
  }

  showAuth();
  setMode("login");
  authForm.reset();
  setMessage(authStatus, "Вы вышли из аккаунта.", "success");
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
