import { supabase, AUTH_REDIRECT_URL } from "./supabase-client.js";

const form = document.querySelector("#recovery-request-form");
const emailInput = document.querySelector("#recovery-email");
const submitButton = document.querySelector("#recovery-request-submit");
const status = document.querySelector("#recovery-request-status");

function setStatus(message, kind = "info") {
  status.textContent = message;
  status.dataset.kind = kind;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setStatus("");

  const email = emailInput.value.trim();
  if (!emailInput.validity.valid || !email) {
    setStatus("Введите корректный адрес электронной почты.", "error");
    emailInput.focus();
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "Отправляем…";

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: AUTH_REDIRECT_URL,
    });

    if (error) {
      const message = (error.message || "").toLowerCase();
      const userMessage = message.includes("rate limit") || message.includes("too many requests")
        ? "Слишком много запросов. Подождите и попробуйте снова."
        : "Не удалось отправить запрос. Проверьте адрес и попробуйте ещё раз.";
      setStatus(userMessage, "error");
      return;
    }

    setStatus("Если аккаунт с таким адресом существует, на почту придёт письмо со ссылкой для восстановления пароля.", "success");
    form.reset();
  } catch {
    setStatus("Не удалось связаться с сервером. Проверьте подключение и попробуйте ещё раз.", "error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Отправить ссылку";
  }
});
