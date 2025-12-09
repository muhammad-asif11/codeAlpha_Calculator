//===== Basic calculator logic with real-time preview and keyboard support =====

const expressionEl = document.getElementById("expression");
const previewEl = document.getElementById("preview");
const keys = document.querySelectorAll(".btn");

let expr = ""; // current expression string

// helper: normalize displayed operators to JS operators for eval
function toJsExpr(s) {
  return s.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
}

// try to evaluate and return string, otherwise empty
function tryEvaluate(s) {
  if (!s) return "";
  try {
    // Avoid unsafe eval on weird input: allow only digits, operators, decimal, parentheses, spaces
    const safe = toJsExpr(s).trim();
    if (/[^0-9+\-*/().\s]/.test(safe)) return "ERR";
    // Use Function to evaluate expression
    // limit length to avoid huge computations
    if (safe.length > 200) return "ERR";
    const result = Function(`"use strict"; return (${safe})`)();
    if (typeof result === "number" && !Number.isFinite(result)) return "ERR";
    return (Math.round((result + Number.EPSILON) * 1e12) / 1e12).toString();
  } catch (e) {
    return "";
  }
}

function updateUI() {
  expressionEl.textContent = expr || "0";
  const preview = tryEvaluate(expr);
  previewEl.textContent = preview ? `= ${preview}` : "";
}

// handle button clicks
keys.forEach((btn) => {
  btn.addEventListener("click", () => {
    const val = btn.dataset.value;
    const action = btn.dataset.action;

    if (action === "ac") {
      expr = "";
    } else if (action === "clear") {
      // clear current entry - emulate small clear: remove last number or simply reset expression
      expr = "";
    } else if (action === "back") {
      expr = expr.slice(0, -1);
    } else if (action === "equal") {
      const result = tryEvaluate(expr);
      if (result && result !== "ERR") {
        expr = result; // show result as new expression
      } else {
        // show error briefly
        previewEl.textContent = "Error";
        setTimeout(updateUI, 700);
      }
    } else if (val !== undefined) {
      // append value
      // prevent two operators in a row (except allowing minus as negative when expression empty)
      const last = expr.slice(-1);
      const operators = ["+", "−", "-", "×", "÷", "*", "/"];
      if (operators.includes(val)) {
        // if expr empty and val is + or × or ÷, ignore (except allow leading minus)
        if (!expr && val !== "−") return;
        // replace last operator with new operator if last is operator
        if (operators.includes(last)) {
          expr = expr.slice(0, -1) + val;
        } else {
          expr += val;
        }
      } else {
        expr += val;
      }
    }

    updateUI();
  });
});

// keyboard support
window.addEventListener("keydown", (e) => {
  // allow numbers and Numpad
  if ((e.key >= "0" && e.key <= "9") || e.key === ".") {
    expr += e.key;
    updateUI();
    return;
  }

  if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    const result = tryEvaluate(expr);
    if (result && result !== "ERR") expr = result;
    updateUI();
    return;
  }

  if (e.key === "Backspace") {
    expr = expr.slice(0, -1);
    updateUI();
    return;
  }

  if (e.key === "Escape") {
    expr = "";
    updateUI();
    return;
  }

  // operators
  const map = {
    "/": "÷",
    "*": "×",
    "-": "−",
    "+": "+",
  };

  if (Object.keys(map).includes(e.key)) {
    // prevent default so browser shortcuts don't trigger
    e.preventDefault();
    const op = map[e.key];
    const last = expr.slice(-1);
    const operators = ["+", "−", "×", "÷", "*", "/", "-"];
    if (!expr && op !== "−") return;
    if (operators.includes(last)) {
      expr = expr.slice(0, -1) + op;
    } else {
      expr += op;
    }
    updateUI();
    return;
  }
});
