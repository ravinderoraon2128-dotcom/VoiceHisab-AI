
const STORAGE_KEY = "voicehisab_transactions_v1";

let transactions = [];

try {
  transactions = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  if (!Array.isArray(transactions)) transactions = [];
} catch {
  transactions = [];
}

const totalBalance = document.getElementById("totalBalance");
const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const transactionList = document.getElementById("transactionList");
const moneyToReceive = document.getElementById("moneyToReceive");
const moneyToPay = document.getElementById("moneyToPay");
const voiceStatus = document.getElementById("voiceStatus");

function formatMoney(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(amount);
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function addTransaction(type, amount, note, person = "") {
  amount = Number(amount);

  if (!Number.isFinite(amount) || amount <= 0) {
    alert("Please enter a valid amount.");
    return;
  }

  transactions.unshift({
    id: Date.now() + Math.random(),
    type,
    amount,
    note: note || type,
    person,
    date: new Date().toISOString()
  });

  saveData();
  renderApp();
}

function renderApp() {
  const income = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const receive = transactions
    .filter(t => t.type === "receive")
    .reduce((sum, t) => sum + t.amount, 0);

  const pay = transactions
    .filter(t => t.type === "pay")
    .reduce((sum, t) => sum + t.amount, 0);

  totalBalance.textContent = formatMoney(income - expense);
  totalIncome.textContent = formatMoney(income);
  totalExpense.textContent = formatMoney(expense);
  moneyToReceive.textContent = formatMoney(receive);
  moneyToPay.textContent = formatMoney(pay);

  if (transactions.length === 0) {
    transactionList.innerHTML = `
      <div class="empty-state">
        <span>📒</span>
        <p>No transactions yet</p>
        <small>Your records will appear here.</small>
      </div>`;
    return;
  }

  transactionList.innerHTML = transactions.slice(0, 10).map(t => {
    const symbols = {
      income: "+",
      expense: "-",
      receive: "↗",
      pay: "↙"
    };

    const labels = {
      income: "Income",
      expense: "Expense",
      receive: "Udhaar to receive",
      pay: "Udhaar to pay"
    };

    return `
      <div class="transaction-row" style="
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:12px;
        padding:15px 12px;
        border-bottom:1px solid #24382c;
      ">
        <div>
          <strong>${escapeHTML(t.note)}</strong>
          <small style="display:block;color:#94a39a;margin-top:5px">
            ${labels[t.type]} · ${new Date(t.date).toLocaleDateString("en-IN")}
            ${t.person ? " · " + escapeHTML(t.person) : ""}
          </small>
        </div>
        <strong style="white-space:nowrap">
          ${symbols[t.type]}${formatMoney(t.amount)}
        </strong>
      </div>`;
  }).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));
}

function askAmount(type) {
  let amount = prompt("Enter amount in rupees:");

  if (amount === null) return;

  amount = Number(amount.trim());

  if (!Number.isFinite(amount) || amount <= 0) {
    alert("Invalid amount.");
    return;
  }

  let note = prompt("Enter description:");

  if (note === null) return;

  note = note.trim() || (type === "income" ? "Income" : "Expense");

  addTransaction(type, amount, note);
}

function askDebt(type) {
  let person = prompt("Enter person's name:");

  if (person === null || !person.trim()) return;

  let amount = prompt("Enter amount in rupees:");

  if (amount === null) return;

  amount = Number(amount.trim());

  if (!Number.isFinite(amount) || amount <= 0) {
    alert("Invalid amount.");
    return;
  }

  let note = prompt("Enter description:");

  if (note === null) return;

  note = note.trim() || "Udhaar";

  addTransaction(type, amount, note, person.trim());
}

document.getElementById("addIncomeBtn").addEventListener("click", () => {
  askAmount("income");
});

document.getElementById("addExpenseBtn").addEventListener("click", () => {
  askAmount("expense");
});

document.getElementById("addDebtBtn").addEventListener("click", () => {
  const choice = prompt(
    "Udhaar:\n1 = Money to receive\n2 = Money to pay"
  );

  if (choice === "1") askDebt("receive");
  if (choice === "2") askDebt("pay");
});

document.getElementById("viewAllBtn").addEventListener("click", () => {
  if (!transactions.length) {
    alert("No transactions recorded yet.");
    return;
  }

  alert(
    transactions.map(t =>
      `${new Date(t.date).toLocaleDateString("en-IN")} | ${t.note} | ${formatMoney(t.amount)}`
    ).join("\n")
  );
});

document.getElementById("historyNav").addEventListener("click", () => {
  document.querySelector(".transactions-section").scrollIntoView({
    behavior: "smooth"
  });
});

document.getElementById("debtNav").addEventListener("click", () => {
  document.querySelector(".debt-section").scrollIntoView({
    behavior: "smooth"
  });
});

document.getElementById("homeNav").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.getElementById("settingsNav").addEventListener("click", () => {
  const choice = confirm("Do you want to delete all saved transactions?");

  if (!choice) return;

  const secondConfirm = confirm("This action cannot be undone. Delete all data?");

  if (!secondConfirm) return;

  transactions = [];
  saveData();
  renderApp();
});

document.getElementById("profileBtn").addEventListener("click", () => {
  alert("Welcome to VoiceHisab AI!");
});

// Voice recognition
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
  const recognition = new SpeechRecognition();

  recognition.lang = "hi-IN";
  recognition.continuous = false;
  recognition.interimResults = false;

  document.getElementById("voiceBtn").addEventListener("click", () => {
    try {
      voiceStatus.textContent = "Listening... बोलिए";
      recognition.start();
    } catch {
      voiceStatus.textContent = "Please try again.";
    }
  });

  recognition.onresult = event => {
    const spokenText = event.results[0][0].transcript;
    voiceStatus.textContent = "Heard: " + spokenText;

    processVoice(spokenText);
  };

  recognition.onerror = () => {
    voiceStatus.textContent = "Voice recognition failed. Try again.";
  };

  recognition.onend = () => {
    if (voiceStatus.textContent === "Listening... बोलिए") {
      voiceStatus.textContent = "Tap the microphone to speak";
    }
  };
} else {
  document.getElementById("voiceBtn").addEventListener("click", () => {
    voiceStatus.textContent =
      "Voice recognition is not supported in this browser.";
  });
}

function processVoice(text) {
  const normalized = text.toLowerCase();

  const amountMatch = normalized.match(/\d+(?:\.\d+)?/);

  if (!amountMatch) {
    alert("Amount not detected. Please try saying the amount clearly.");
    return;
  }

  const amount = Number(amountMatch[0]);

  let type = null;

  if (/kharch|kharid|expense|spent|buy|bought|nikaal|nikale|खर्च|खरीद|खरीदा|खरीदी/.test(normalized)) {
    type = "expense";
  } else if (/kamai|income|salary|received|earn|sale|becha|बेचा|आमदनी|कमाई|वेतन/.test(normalized)) {
    type = "income";
  }

  if (!type) {
    type = confirm(
      "Expense detected nahi hua.\nOK = Income\nCancel = Expense"
    ) ? "income" : "expense";
  }

  addTransaction(type, amount, text);
  voiceStatus.textContent = "Transaction saved!";
}

renderApp();
