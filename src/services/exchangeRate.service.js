
const EXCHANGE_RATE_URL = 'https://open.er-api.com/v6/latest/KZT';

async function getExchangeRate(currency) {
  const response = await fetch(EXCHANGE_RATE_URL, {
    signal: AbortSignal.timeout(5000)
  });

  if (!response.ok) {
    throw new Error('Exchange rate API request failed');
  }

  const data = await response.json();

  if (
    data.result !== 'success' ||
    !data.rates ||
    !Number.isFinite(data.rates[currency])
  ) {
    throw new Error('Exchange rate data is unavailable');
  }

  return data.rates[currency];
}

module.exports = { getExchangeRate };
