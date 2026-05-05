const BRL_FORMATTER = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatPriceInput(value) {
  const digitsOnly = String(value || '').replace(/\D/g, '');

  if (!digitsOnly) {
    return '';
  }

  const asNumber = Number(digitsOnly) / 100;
  return BRL_FORMATTER.format(asNumber);
}

export function formatPriceForDisplay(value) {
  const parsed = parsePriceInput(value);

  if (!parsed) {
    return 'R$ 0,00';
  }

  return BRL_FORMATTER.format(parsed);
}

export function parsePriceInput(value) {
  const digitsOnly = String(value || '').replace(/\D/g, '');

  if (!digitsOnly) {
    return 0;
  }

  return Number(digitsOnly) / 100;
}
