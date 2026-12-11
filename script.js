"use strict";

const form = document.querySelector("#checkout-form");
const cardNumberInput = document.querySelector("#card-number");
const cardNameInput = document.querySelector("#card-name");
const expiryInput = document.querySelector("#card-expiry");
const cvcInput = document.querySelector("#card-cvc");
const paymentResult = document.querySelector("#payment-result");

const errors = {
  cardNumber: document.querySelector("#card-number-error"),
  cardName: document.querySelector("#card-name-error"),
  cardExpiry: document.querySelector("#card-expiry-error"),
  cardCvc: document.querySelector("#card-cvc-error")
};

const digitsOnly = (value) => /^\d+$/.test(value);
const cardholderNamePattern = /^[\p{L}]+(?:\s+[\p{L}]+)*$/u;

function getCardNumberError(value) {
  if (!value) return "Informe o número do cartão.";
  if (!digitsOnly(value)) return "Use apenas números no cartão.";
  if (value.length !== 16) return "O cartão deve ter 16 dígitos.";
  if (!passesLuhn(value)) return "Número de cartão inválido.";
  return "";
}

function passesLuhn(cardNumber) {
  let sum = 0;
  let shouldDouble = false;

  for (let index = cardNumber.length - 1; index >= 0; index -= 1) {
    let digit = Number(cardNumber[index]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

function getExpiryError(value) {
  if (!value) return "Informe a validade do cartão.";
  if (!/^\d{2}\/\d{2}$/.test(value)) return "Use o formato MM/AA.";

  const month = Number(value.slice(0, 2));
  const year = 2000 + Number(value.slice(3, 5));
  if (month < 1 || month > 12) return "Informe um mês válido.";

  const now = new Date();
  const expiryEnd = new Date(year, month, 0, 23, 59, 59);
  if (expiryEnd < now) return "Este cartão está vencido.";
  return "";
}

function validateField(input, errorElement, message) {
  errorElement.textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
  return !message;
}

function validateForm() {
  const normalizedName = cardNameInput.value.trim().replace(/\s+/g, " ").toLocaleUpperCase("pt-BR");
  cardNameInput.value = normalizedName;

  const validNumber = validateField(cardNumberInput, errors.cardNumber, getCardNumberError(cardNumberInput.value));
  const validName = validateField(
    cardNameInput,
    errors.cardName,
    !normalizedName ? "Informe o nome impresso no cartão." :
      !cardholderNamePattern.test(normalizedName) ? "Use apenas letras e espaços no nome." : ""
  );
  const validExpiry = validateField(expiryInput, errors.cardExpiry, getExpiryError(expiryInput.value));
  const validCvc = validateField(
    cvcInput,
    errors.cardCvc,
    !cvcInput.value ? "Informe o código de segurança." :
      !/^\d{3}$/.test(cvcInput.value) ? "O CVC deve ter 3 dígitos numéricos." : ""
  );

  return validNumber && validName && validExpiry && validCvc;
}

function clearPaymentResult() {
  paymentResult.hidden = true;
  paymentResult.textContent = "";
  paymentResult.className = "payment-result";
}

cardNumberInput.addEventListener("input", () => {
  cardNumberInput.value = cardNumberInput.value.replace(/\s/g, "");
  if (!paymentResult.hidden) clearPaymentResult();
});

cardNameInput.addEventListener("input", () => {
  cardNameInput.value = cardNameInput.value.toLocaleUpperCase("pt-BR");
  if (!paymentResult.hidden) clearPaymentResult();
});

expiryInput.addEventListener("input", () => {
  const digits = expiryInput.value.replace(/\D/g, "").slice(0, 4);
  expiryInput.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  if (!paymentResult.hidden) clearPaymentResult();
});

cvcInput.addEventListener("input", () => {
  if (!paymentResult.hidden) clearPaymentResult();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearPaymentResult();

  if (!validateForm()) {
    const invalidFields = Array.from(form.querySelectorAll('[aria-invalid="true"]'))
      .map((input) => input.name);
    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    paymentResult.hidden = false;
    paymentResult.classList.add("failure");
    paymentResult.textContent = "Não foi possível concluir o pagamento. Confira os dados informados.";
    form.dispatchEvent(new CustomEvent("transaction:failure", {
      bubbles: true,
      detail: { status: "failure", reason: "validation", invalidFields }
    }));
    firstInvalid?.focus();
    return;
  }

  paymentResult.hidden = false;
  paymentResult.classList.add("success");
  paymentResult.textContent = "Pagamento aprovado! Seu pedido foi concluído com sucesso.";
  form.dispatchEvent(new CustomEvent("transaction:success", {
    bubbles: true,
    detail: { status: "success" }
  }));
});

form.addEventListener("invalid-payment", (event) => {
  paymentResult.hidden = false;
  paymentResult.className = "payment-result failure";
  paymentResult.textContent = event.detail?.message || "Pagamento não aprovado. Verifique os dados do cartão.";
  form.dispatchEvent(new CustomEvent("transaction:failure", {
    bubbles: true,
    detail: { status: "failure", reason: "payment-declined" }
  }));
});

window.dispatchEvent(new CustomEvent("checkout:ready"));
