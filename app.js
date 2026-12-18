(function () {
  "use strict";

  const calc = window.FinanceCalc;
  const cfg = window.AFFILIATE_CONFIG || {};

  function $(id) {
    return document.getElementById(id);
  }

  function isValidHttpsUrl(url) {
    return typeof url === "string" && /^https:\/\/.+/.test(url) && !url.includes("PASTE_ACCESSTRADE");
  }

  // 1. Tab switching
  const tabButtons = document.querySelectorAll(".tab-btn");
  const panels = {
    savings: $("panel-savings"),
    salary: $("panel-salary"),
    banks: $("panel-banks"),
    "excel-sme": $("panel-excel-sme")
  };

  function activateTab(target) {
    tabButtons.forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tab") === target);
    });
    Object.keys(panels).forEach(function (key) {
      panels[key].classList.toggle("hidden", key !== target);
    });
  }

  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activateTab(btn.getAttribute("data-tab"));
    });
  });

  document.querySelectorAll(".jump-banks").forEach(function (link) {
    link.addEventListener("click", function (ev) {
      ev.preventDefault();
      activateTab("banks");
      panels.banks.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  document.querySelectorAll(".jump-sme").forEach(function (link) {
    link.addEventListener("click", function (ev) {
      ev.preventDefault();
      activateTab("excel-sme");
      panels["excel-sme"].scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  document.querySelectorAll(".copy-order-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const txt = btn.getAttribute("data-copy-order") || "";
      if (navigator.clipboard && txt) {
        navigator.clipboard.writeText(txt).then(function () {
          const old = btn.textContent;
          btn.textContent = "Đã sao chép — dán vào email gửi buisituanvn@gmail.com";
          setTimeout(function () { btn.textContent = old; }, 2600);
        }).catch(function () {});
      }
    });
  });

  // Support direct hash navigation (#panel-excel-sme, #panel-salary, #panel-banks)
  if (window.location.hash === "#panel-excel-sme") {
    activateTab("excel-sme");
  } else if (window.location.hash === "#panel-salary") {
    activateTab("salary");
  } else if (window.location.hash === "#panel-banks") {
    activateTab("banks");
  }

  // 2. Savings & Compound Interest Calculator
  function updateSavings() {
    const res = calc.calculateSavings({
      principal: Number($("sav-principal").value) * 1000000,
      monthlyDeposit: Number($("sav-monthly").value) * 1000000,
      annualRatePct: Number($("sav-rate").value),
      months: Number($("sav-months").value),
      compounding: $("sav-mode").value
    });

    $("sav-total-deposit").textContent = calc.formatVnd(res.totalDeposited);
    $("sav-total-interest").textContent = calc.formatVnd(res.totalInterest);
    $("sav-final-balance").textContent = calc.formatVnd(res.finalBalance);
    $("sav-gain-pct").textContent = "+" + res.effectiveGainPct + "%";

    const tbody = $("sav-schedule-body");
    tbody.innerHTML = "";
    res.schedule.forEach(function (row) {
      const tr = document.createElement("tr");
      tr.innerHTML =
        "<td>Tháng " + row.month + "</td>" +
        '<td class="num">' + calc.formatVnd(row.deposited) + "</td>" +
        '<td class="num">' + calc.formatVnd(row.interest) + "</td>" +
        '<td class="num"><strong>' + calc.formatVnd(row.balance) + "</strong></td>";
      tbody.appendChild(tr);
    });
  }

  ["sav-principal", "sav-monthly", "sav-rate", "sav-months", "sav-mode"].forEach(function (id) {
    $(id).addEventListener("input", updateSavings);
    $(id).addEventListener("change", updateSavings);
  });

  // 3. Gross to Net Salary Calculator
  function updateSalary() {
    const res = calc.calculateGrossToNet({
      grossVnd: Number($("sal-gross").value) * 1000000,
      dependents: Number($("sal-dependents").value),
      region: Number($("sal-region").value),
      personalDeduction: Number($("sal-personal-ded").value) * 1000000,
      dependentDeduction: Number($("sal-dep-ded").value) * 1000000
    });

    $("sal-net").textContent = calc.formatVnd(res.net);
    $("sal-ins").textContent = "-" + calc.formatVnd(res.totalInsurance);
    $("sal-tax").textContent = "-" + calc.formatVnd(res.pitTax);
    $("sal-taxable").textContent = calc.formatVnd(res.taxableIncome);

    $("sal-detail-body").innerHTML =
      "<tr><td>Lương Gross</td><td class='num'><strong>" + calc.formatVnd(res.gross) + "</strong></td></tr>" +
      "<tr><td>BHXH (8%)</td><td class='num'>-" + calc.formatVnd(res.bhxh) + "</td></tr>" +
      "<tr><td>BHYT (1,5%)</td><td class='num'>-" + calc.formatVnd(res.bhyt) + "</td></tr>" +
      "<tr><td>BHTN (1%)</td><td class='num'>-" + calc.formatVnd(res.bhtn) + "</td></tr>" +
      "<tr><td>Thu nhập trước thuế</td><td class='num'>" + calc.formatVnd(res.incomeBeforeTax) + "</td></tr>" +
      "<tr><td>Tổng giảm trừ gia cảnh</td><td class='num'>" + calc.formatVnd(res.totalDeduction) + "</td></tr>" +
      "<tr><td>Thuế TNCN lũy tiến</td><td class='num'>-" + calc.formatVnd(res.pitTax) + "</td></tr>" +
      "<tr><td><strong>Lương thực nhận (Net)</strong></td><td class='num'><strong>" + calc.formatVnd(res.net) + "</strong></td></tr>";
  }

  ["sal-gross", "sal-dependents", "sal-region", "sal-personal-ded", "sal-dep-ded"].forEach(function (id) {
    $(id).addEventListener("input", updateSalary);
    $(id).addEventListener("change", updateSalary);
  });

  // 4. Digital Bank Comparison Cards (from config.js)
  const banksList = [cfg.mbBank, cfg.vpBank].filter(Boolean);
  let activeFilter = "all";

  function renderBanks() {
    const container = $("bank-cards-container");
    container.innerHTML = "";

    banksList.forEach(function (bank) {
      const card = document.createElement("article");
      const isRec = activeFilter !== "all" && Array.isArray(bank.bestFor) && bank.bestFor.indexOf(activeFilter) !== -1;
      card.className = "bank-card" + (isRec ? " recommended" : "");

      const itemsHtml = (bank.highlights || []).map(function (h) {
        return "<li>" + h + "</li>";
      }).join("");

      const hasLink = isValidHttpsUrl(bank.url);
      const ctaHtml = hasLink
        ? '<a class="cta-btn" href="' + bank.url + '" target="_blank" rel="noopener noreferrer sponsored">' + bank.ctaLabel + " →</a>"
        : '<span class="cta-btn disabled" title="Cập nhật link trong config.js">' + bank.shortName + " — Chờ gắn link ACCESSTRADE trong config.js</span>";

      card.innerHTML =
        "<div>" +
        '<span class="bank-badge">' + (isRec ? "★ Phù hợp nhu cầu vừa chọn · " : "") + bank.badge + "</span>" +
        "<h3>" + bank.name + "</h3>" +
        "<ul>" + itemsHtml + "</ul>" +
        "</div>" +
        ctaHtml;

      container.appendChild(card);
    });
  }

  document.querySelectorAll(".chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      activeFilter = chip.getAttribute("data-filter");
      document.querySelectorAll(".chip").forEach(function (c) {
        c.classList.toggle("active", c === chip);
      });
      renderBanks();
    });
  });

  updateSavings();
  updateSalary();
  renderBanks();
})();
