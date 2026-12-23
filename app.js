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
    cards: $("panel-cards"),
    banks: $("panel-banks")
  };

  function activateTab(target) {
    tabButtons.forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tab") === target);
    });
    Object.keys(panels).forEach(function (key) {
      if (panels[key]) {
        panels[key].classList.toggle("hidden", key !== target);
      }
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

  // 4. Credit Card Cashback & 0% Installment Calculator
  function updateCashback() {
    const res = calc.calculateCashbackNet({
      bonusSpendMonthly: Number($("cb-bonus-spend").value) * 1000000,
      bonusRatePct: Number($("cb-bonus-rate").value),
      otherSpendMonthly: Number($("cb-other-spend").value) * 1000000,
      otherRatePct: Number($("cb-other-rate").value),
      monthlyCap: Number($("cb-cap").value) * 1000,
      annualFee: Number($("cb-fee").value) * 1000
    });

    $("cb-monthly").textContent = calc.formatVnd(res.monthlyCashback);
    $("cb-annual").textContent = calc.formatVnd(res.annualCashback);
    $("cb-net").textContent = (res.netAnnualBenefit >= 0 ? "+" : "") + calc.formatVnd(res.netAnnualBenefit);
    $("cb-eff-rate").textContent = res.effectiveRatePct + "%";

    $("cb-detail-body").innerHTML =
      "<tr><td>Tổng chi tiêu qua thẻ / tháng</td><td class='num'>" + calc.formatVnd(res.totalMonthlySpend) + "</td></tr>" +
      "<tr><td>Tiền hoàn trước trần / tháng</td><td class='num'>" + calc.formatVnd(res.uncappedMonthly) + "</td></tr>" +
      "<tr><td>Phí thường niên / năm</td><td class='num'>-" + calc.formatVnd(res.annualFee) + "</td></tr>" +
      "<tr><td><strong>Chi tiêu nhóm ưu đãi hòa vốn phí năm / tháng</strong></td><td class='num'><strong>" + calc.formatVnd(res.breakEvenBonusMonthly) + "</strong></td></tr>";

    const capNote = $("cb-cap-note");
    if (res.hitCap) {
      capNote.innerHTML = "<strong>Lưu ý chạm trần:</strong> Mức chi tiêu hiện tại đã vượt trần hoàn tiền hằng tháng (" + calc.formatVnd(res.uncappedMonthly) + " bị giới hạn còn " + calc.formatVnd(res.monthlyCashback) + "). Bạn nên tách phần vượt sang thẻ hoặc tài khoản thứ hai.";
    } else if (res.netAnnualBenefit < 0) {
      capNote.innerHTML = "<strong>Chưa hòa vốn phí thường niên:</strong> Tiền hoàn dự kiến cả năm đang thấp hơn phí thường niên. Chỉ nên giữ thẻ nếu được miễn phí thường niên hoặc tăng chi tiêu thực tế đúng nhu cầu.";
    } else {
      capNote.innerHTML = "<strong>Đạt điểm hòa vốn:</strong> Với mức chi tiêu này, tiền hoàn dự kiến đã bù đắp đủ phí thường niên và dư ròng " + calc.formatVnd(res.netAnnualBenefit) + "/năm (nếu thanh toán đúng hạn 100% sao kê).";
    }
  }

  ["cb-bonus-spend", "cb-bonus-rate", "cb-other-spend", "cb-other-rate", "cb-cap", "cb-fee"].forEach(function (id) {
    $(id).addEventListener("input", updateCashback);
    $(id).addEventListener("change", updateCashback);
  });

  function updateInstallment() {
    const res = calc.calculateInstallmentTrueCost({
      priceVnd: Number($("ins-price").value) * 1000000,
      months: Number($("ins-months").value),
      feePct: Number($("ins-fee-pct").value),
      feeType: $("ins-fee-type").value
    });

    $("ins-monthly").textContent = calc.formatVnd(res.monthlyPayment);
    $("ins-total-fee").textContent = calc.formatVnd(res.totalFee);
    $("ins-total-pay").textContent = calc.formatVnd(res.totalPayable);
    $("ins-apr").textContent = res.approxEffectiveAprPct + "%/năm";
  }

  ["ins-price", "ins-months", "ins-fee-type", "ins-fee-pct"].forEach(function (id) {
    $(id).addEventListener("input", updateInstallment);
    $(id).addEventListener("change", updateInstallment);
  });

  // 5. Digital Bank Comparison Cards (from config.js — only active verified links render)
  const banksList = [cfg.mbBank, cfg.vpBank, cfg.vibCard, cfg.cakeBank].filter(function (item) {
    return item && item.enabled !== false && isValidHttpsUrl(item.url);
  });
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

      const ctaHtml = '<a class="cta-btn" href="' + bank.url + '" target="_blank" rel="noopener noreferrer sponsored">' + bank.ctaLabel + " →</a>";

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
  updateCashback();
  updateInstallment();
  renderBanks();
})();
