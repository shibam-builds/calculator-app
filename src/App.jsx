import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [currentValue, setCurrentValue] = useState("0");
  const [storedValue, setStoredValue] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [history, setHistory] = useState(() => {
  try {
    const savedHistory = localStorage.getItem("calculator-history");
    return savedHistory ? JSON.parse(savedHistory) : [];
  } catch {
    return [];
  }
});

  function formatNumber(number) {
    if (!Number.isFinite(number)) return "Error";
    return String(Number(number.toPrecision(12)));
  }

  function calculate(first, second, op) {
    switch (op) {
      case "+":
        return first + second;
      case "-":
        return first - second;
      case "×":
        return first * second;
      case "÷":
        return second === 0 ? null : first / second;
      default:
        return second;
    }
  }

  function handleNumber(number) {
    if (waitingForOperand || currentValue === "Error") {
      setCurrentValue(number);
      setWaitingForOperand(false);
    } else {
      setCurrentValue((prev) =>
        prev === "0" ? number : prev + number
      );
    }
  }

  function handleDecimal() {
    if (waitingForOperand || currentValue === "Error") {
      setCurrentValue("0.");
      setWaitingForOperand(false);
    } else if (!currentValue.includes(".")) {
      setCurrentValue((prev) => prev + ".");
    }
  }

  function handleClear() {
    setCurrentValue("0");
    setStoredValue(null);
    setOperator(null);
    setWaitingForOperand(false);
  }

  function handleDelete() {
    if (waitingForOperand || currentValue === "Error") {
      setCurrentValue("0");
      setWaitingForOperand(false);
      return;
    }

    setCurrentValue((prev) =>
      prev.length > 1 ? prev.slice(0, -1) : "0"
    );
  }

  function handleSign() {
    if (currentValue === "0" || currentValue === "Error") return;

    setCurrentValue((prev) =>
      prev.startsWith("-") ? prev.slice(1) : "-" + prev
    );
  }

  function handlePercentage() {
    const value = Number(currentValue);
    let result = value / 100;

    if (storedValue !== null && operator) {
      result =
        operator === "+" || operator === "-"
          ? storedValue * value / 100
          : value / 100;
    }

    setCurrentValue(formatNumber(result));
    setWaitingForOperand(false);
  }

  function handleOperator(nextOperator) {
    const inputValue = Number(currentValue);

    if (storedValue !== null && operator && !waitingForOperand) {
      const result = calculate(storedValue, inputValue, operator);

      if (result === null) {
        setCurrentValue("Error");
        setStoredValue(null);
        setOperator(null);
        setWaitingForOperand(true);
        return;
      }

      const formatted = formatNumber(result);
      setCurrentValue(formatted);
      setStoredValue(Number(formatted));
    } else if (storedValue === null) {
      setStoredValue(inputValue);
    }

    setOperator(nextOperator);
    setWaitingForOperand(true);
  }

  function handleCalculate() {
    if (storedValue === null || !operator || waitingForOperand) return;

    const secondValue = Number(currentValue);
    const result = calculate(storedValue, secondValue, operator);

    const expression =
      `${formatNumber(storedValue)} ${operator} ${currentValue}`;

    if (result === null) {
      setCurrentValue("Error");
      setHistory((prev) => [
        { id: Date.now(), expression, result: "Cannot divide by zero" },
        ...prev
      ]);
    } else {
      const formatted = formatNumber(result);
      setCurrentValue(formatted);

      setHistory((prev) => [
        { id: Date.now(), expression, result: formatted },
        ...prev
      ]);
    }

    setStoredValue(null);
    setOperator(null);
    setWaitingForOperand(true);
  }

  function handleClearHistory() {
    setHistory([]);
  }

  useEffect(() => {
    function handleKeyDown(event) {
      const key = event.key;

      if (key >= "0" && key <= "9") {
        handleNumber(key);
      } else if (key === ".") {
        handleDecimal();
      } else if (key === "+") {
        handleOperator("+");
      } else if (key === "-") {
        handleOperator("-");
      } else if (key === "*") {
        handleOperator("×");
      } else if (key === "/") {
        event.preventDefault();
        handleOperator("÷");
      } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        handleCalculate();
      } else if (key === "Backspace") {
        handleDelete();
      } else if (key === "Escape") {
        handleClear();
      } else if (key === "%") {
        handlePercentage();
      }
    }
   
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  });
  useEffect(() => {
  localStorage.setItem(
    "calculator-history",
    JSON.stringify(history)
  );
}, [history]);

  return (
    <div className="app-container">

      <main className="calculator">

        <div className="calculator-header">
          <div>
            <p className="eyebrow">SIMPLE & SMART</p>
            <h1>Calculator</h1>
          </div>
          <span className="calculator-icon">÷</span>
        </div>

        <div className="display">
          <p className="previous-value">
            {storedValue !== null && operator
              ? `${formatNumber(storedValue)} ${operator}`
              : "Ready to calculate"}
          </p>

          <h2 className="current-value">{currentValue}</h2>
        </div>

        <div className="buttons">

          <button className="special" onClick={handleClear}>AC</button>
          <button className="special" onClick={handleDelete}>DEL</button>
          <button className="special" onClick={handlePercentage}>%</button>
          <button className="operator" onClick={() => handleOperator("÷")}>÷</button>

          <button onClick={() => handleNumber("7")}>7</button>
          <button onClick={() => handleNumber("8")}>8</button>
          <button onClick={() => handleNumber("9")}>9</button>
          <button className="operator" onClick={() => handleOperator("×")}>×</button>

          <button onClick={() => handleNumber("4")}>4</button>
          <button onClick={() => handleNumber("5")}>5</button>
          <button onClick={() => handleNumber("6")}>6</button>
          <button className="operator" onClick={() => handleOperator("-")}>−</button>

          <button onClick={() => handleNumber("1")}>1</button>
          <button onClick={() => handleNumber("2")}>2</button>
          <button onClick={() => handleNumber("3")}>3</button>
          <button className="operator" onClick={() => handleOperator("+")}>+</button>

          <button onClick={handleSign}>+/−</button>
          <button onClick={() => handleNumber("0")}>0</button>
          <button onClick={handleDecimal}>.</button>
          <button className="equals" onClick={handleCalculate}>=</button>

        </div>

        <p className="keyboard-hint">
          Keyboard supported · Enter to calculate · Esc to clear
        </p>

      </main>

      <section className="history">

        <div className="history-header">
          <h2>History</h2>
          <button onClick={handleClearHistory}>Clear</button>
        </div>

        {history.length === 0 ? (
          <p className="empty-history">
            Your calculations will appear here.
          </p>
        ) : (
          <div className="history-list">
            {history.map((item) => (
              <div className="history-item" key={item.id}>
                <p>{item.expression}</p>
                <h3>{item.result}</h3>
              </div>
            ))}
          </div>
        )}

      </section>

    </div>
  );
}

export default App;