
import { useState } from "react";
import { Link } from "react-router-dom";
import "./CurrencyConverter.css";

const currencies = [
  { code: "INR", name: "Indian Rupee", symbol: "₹" },
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "GBP", name: "British Pound", symbol: "£" },
  { code: "AED", name: "UAE Dirham", symbol: "د.إ" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$" },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$" },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$" },
  { code: "CHF", name: "Swiss Franc", symbol: "Fr" },
];

const rates = {
  INR: 1,
  USD: 90,
  EUR: 105,
  GBP: 120,
  AED: 24.5,
  JPY: 0.59,
  AUD: 59,
  CAD: 65,
  SGD: 68,
  CHF: 112,
};

export default function CurrencyConverter() {
  const [amount, setAmount] = useState("1000");
  const [fromCurrency, setFromCurrency] = useState("INR");
  const [toCurrency, setToCurrency] = useState("USD");
  const [history, setHistory] = useState([]);

  const numericAmount = Number(amount);
  const convertedAmount =
    amount !== "" && Number.isFinite(numericAmount) && numericAmount >= 0
      ? (numericAmount * rates[toCurrency]) / rates[fromCurrency]
      : null;

  const from = currencies.find((item) => item.code === fromCurrency);
  const to = currencies.find((item) => item.code === toCurrency);

  const formatAmount = (value, code) =>
    new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    }).format(value) + ` ${code}`;

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const handleConvert = () => {
    if (
      amount === "" ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      alert("Please enter a valid amount greater than zero.");
      return;
    }

    if (fromCurrency === toCurrency) {
      alert("Please select two different currencies.");
      return;
    }

    const result = (numericAmount * rates[toCurrency]) / rates[fromCurrency];

    const newRecord = {
      id: Date.now(),
      amount: numericAmount,
      from: fromCurrency,
      to: toCurrency,
      result,
    };

    setHistory((previous) => [newRecord, ...previous].slice(0, 5));
  };

  const quickAmounts = [500, 1000, 5000, 10000];

  return (
    <div className="currency-page">
      <div className="currency-container">

        {/* Breadcrumb */}
        <div className="currency-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/travel-tools">Travel Tools</Link>
          <span>/</span>
          <strong>Currency Converter</strong>
        </div>

        {/* Heading */}
        <section className="currency-heading">
          <span className="currency-eyebrow">SMART TRAVEL TOOLS</span>
          <h1>Currency <span>Converter</span></h1>
          <p>
            Convert currencies easily and estimate your travel expenses
            before your next international journey.
          </p>
        </section>

        {/* Converter */}
        <section className="currency-converter-card">

          <div className="currency-card-heading">
            <div>
              <span>EXCHANGE CALCULATOR</span>
              <h2>Convert Your Money</h2>
            </div>
            <div className="currency-heading-icon">💱</div>
          </div>

          <div className="currency-input-section">
            <label>Amount</label>
            <div className="currency-amount-input">
              <span>{from.symbol}</span>
              <input
                type="number"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
              />
            </div>
          </div>

          <div className="currency-selection-row">

            <div className="currency-select-box">
              <label>From</label>
              <div className="currency-select-wrapper">
                <select
                  value={fromCurrency}
                  onChange={(e) => setFromCurrency(e.target.value)}
                >
                  {currencies.map((currency) => (
                    <option key={currency.code} value={currency.code}>
                      {currency.code} - {currency.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              className="currency-swap-button"
              onClick={handleSwap}
              aria-label="Swap currencies"
              title="Swap currencies"
            >
              ⇄
            </button>

            <div className="currency-select-box">
              <label>To</label>
              <div className="currency-select-wrapper">
                <select
                  value={toCurrency}
                  onChange={(e) => setToCurrency(e.target.value)}
                >
                  {currencies.map((currency) => (
                    <option key={currency.code} value={currency.code}>
                      {currency.code} - {currency.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

          </div>

          {/* Result */}
          <div className="currency-result-box">
            <span>CONVERTED AMOUNT</span>

            {convertedAmount !== null ? (
              <h2>
                {to.symbol} {formatAmount(convertedAmount, toCurrency)}
              </h2>
            ) : (
              <h2>Enter a valid amount</h2>
            )}

            <p>
              {amount !== "" && numericAmount >= 0 && Number.isFinite(numericAmount)
                ? `${formatAmount(numericAmount, fromCurrency)} = ${
                    convertedAmount !== null
                      ? formatAmount(convertedAmount, toCurrency)
                      : "—"
                  }`
                : "Your converted amount will appear here"}
            </p>
          </div>

          <button
            type="button"
            className="currency-convert-button"
            onClick={handleConvert}
          >
            Convert Currency →
          </button>

          <p className="currency-rate-note">
            Indicative demo rates only. Live exchange rates are not connected.
          </p>

        </section>

        {/* Quick Amounts */}
        <section className="currency-quick-section">
          <div className="currency-section-heading">
            <span>QUICK AMOUNTS</span>
            <h2>Choose an Amount</h2>
          </div>

          <div className="currency-quick-grid">
            {quickAmounts.map((value) => (
              <button
                key={value}
                className={Number(amount) === value ? "active" : ""}
                onClick={() => setAmount(String(value))}
              >
                ₹{value.toLocaleString("en-IN")}
              </button>
            ))}
          </div>
        </section>

        {/* Popular Currencies */}
        <section className="currency-popular-section">
          <div className="currency-section-heading">
            <span>GLOBAL CURRENCIES</span>
            <h2>Popular Travel Currencies</h2>
          </div>

          <div className="currency-popular-grid">
            {currencies.filter((item) => item.code !== "INR").slice(0, 6).map((item) => (
              <div className="currency-popular-card" key={item.code}>
                <span className="currency-popular-symbol">{item.symbol}</span>
                <div>
                  <h3>{item.code}</h3>
                  <p>{item.name}</p>
                </div>
                <strong>
                  ₹{rates[item.code].toLocaleString("en-IN")}
                </strong>
              </div>
            ))}
          </div>
        </section>

        {/* History */}
        <section className="currency-history-section">
          <div className="currency-section-heading">
            <span>RECENT ACTIVITY</span>
            <h2>Conversion History</h2>
          </div>

          {history.length > 0 ? (
            <div className="currency-history-list">
              {history.map((record) => (
                <div className="currency-history-item" key={record.id}>
                  <div>
                    <strong>{formatAmount(record.amount, record.from)}</strong>
                    <span>→ {record.to}</span>
                  </div>
                  <strong>
                    {formatAmount(record.result, record.to)}
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="currency-empty-history">
              <span>📊</span>
              <h3>No conversion history yet</h3>
              <p>Your recent conversions will appear here.</p>
            </div>
          )}
        </section>

        {/* Travel Tip */}
        <section className="currency-travel-tip">
          <span>💡</span>
          <div>
            <h3>Smart Travel Tip</h3>
            <p>
              Before travelling internationally, compare exchange rates
              and check additional conversion fees charged by banks
              or currency exchange providers.
            </p>
          </div>
        </section>

        <div className="currency-back-link">
          <Link to="/travel-tools">← Back to Travel Tools</Link>
        </div>

        <p className="currency-demo-note">
          Demo exchange rates are used for interface testing only.
          Actual rates may differ.
        </p>

      </div>
    </div>
  );
}
