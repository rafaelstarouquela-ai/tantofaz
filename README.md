# Checkout Casa Forma

Página estática de checkout de demonstração, feita com HTML, CSS e JavaScript puro. Não precisa instalar dependências nem de servidor: abra `index.html` em um navegador.

## Validações

- Cartão com exatamente 16 dígitos numéricos e checksum Luhn válido.
- Nome do titular obrigatório, limitado a letras e espaços; normalizado para maiúsculas.
- Validade no formato `MM/AA`, com mês válido e cartão não vencido.
- CVC com exatamente 3 dígitos numéricos.

Use para testar um cartão de demonstração válido: `4242424242424242`, nome `Maria da Silva`, validade futura e qualquer CVC de três dígitos. Os dados não são enviados nem armazenados.

## Eventos

Após um envio válido, o formulário dispara `transaction:success`, com `detail.status` igual a `"success"`. Um envio com dados inválidos dispara `transaction:failure`, com `detail.status` igual a `"failure"` e a lista `detail.invalidFields`. O evento `invalid-payment` no formulário pode ser disparado pela integração de pagamento para exibir uma recusa real; isso também dispara `transaction:failure`:

```js
document.querySelector("#checkout-form").dispatchEvent(
  new CustomEvent("invalid-payment", {
    detail: { message: "Pagamento não aprovado pelo emissor." }
  })
);
```

Uma falha de validação impede o envio e apresenta os erros no próprio formulário.

> Esta é uma demonstração de interface; não processa pagamentos reais. A aprovação simulada confirma que os dados passaram pelas validações locais.
