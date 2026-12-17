// Job-loss runway calculator — all client-side, nothing leaves the browser.

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("rw-form");
  if (!form) return; // this script only runs on the runway calculator page

  const $ = (id) => document.getElementById(id);
  const num = (id) => {
    const v = parseFloat($(id).value);
    return Number.isFinite(v) && v > 0 ? v : 0;
  };

  const el = {
    months: $("rw-months"),
    date: $("rw-date"),
    available: $("rw-available"),
    burn: $("rw-burn"),
    lean: $("rw-lean"),
    per100: $("rw-per100"),
    per100Label: $("rw-per100").previousElementSibling,
    note: $("rw-note"),
    fill: $("rw-meter-fill"),
    targetMark: $("rw-meter-target"),
    targetLabel: $("rw-meter-label"),
  };

  function money(n) {
    const currency = $("currency").value;
    try {
      return n.toLocaleString("en-US", { style: "currency", currency, maximumFractionDigits: 0 });
    } catch (e) {
      return Math.round(n).toLocaleString("en-US");
    }
  }

  const fmtMonths = (m) => {
    if (m >= 120) return "10+ years";
    if (m >= 24) return `${(m / 12).toFixed(1)} years`;
    return `${m.toFixed(1)} months`;
  };

  function endDate(months) {
    const d = new Date();
    d.setDate(d.getDate() + Math.round(months * 30.44));
    return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }

  function recalculate() {
    const target = parseInt($("target").value, 10);
    const useInv = $("use-investments").checked;
    const available =
      num("cash") + num("severance") + (useInv ? num("investments") : 0) - num("oneoffs");
    const income = num("income");
    const essentials = num("essentials");
    const spend = essentials + num("extras");
    const burn = spend - income; // monthly shortfall at normal spending
    const leanBurn = essentials - income; // shortfall in lean mode

    el.targetLabel.textContent = `Target: ${target} months`;
    // A meaningful monthly cut differs by currency: 100 in USD/GBP/EUR, 1,000 in HKD.
    const step = $("currency").value === "HKD" ? 1000 : 100;
    el.per100Label.textContent = `Every ${money(step)} you cut each month adds`;

    const nothingEntered = available === 0 && spend === 0 && income === 0;
    if (nothingEntered) {
      el.months.textContent = "—";
      el.date.textContent = "Fill in your numbers to see how long your money lasts.";
      ["available", "burn", "lean", "per100"].forEach((k) => (el[k].textContent = "—"));
      el.note.textContent =
        "Your runway is a starting point, not a verdict. The next step is a plan for stretching it.";
      setMeter(0, target);
      return;
    }

    const runway = (shortfall) => {
      if (shortfall <= 0) return Infinity; // income already covers spending
      return Math.max(available, 0) / shortfall;
    };
    const months = runway(burn);
    const leanMonths = runway(leanBurn);

    el.available.textContent = money(available);
    el.burn.textContent = burn > 0 ? money(burn) : "None — income covers it";
    el.lean.textContent = leanMonths === Infinity ? "Covered by income" : fmtMonths(leanMonths);

    if (burn > step && available > 0) {
      const extraWeeks = (runway(burn - step) - months) * 4.345;
      const days = Math.round(extraWeeks * 7);
      el.per100.textContent =
        extraWeeks >= 1
          ? `${extraWeeks.toFixed(1)} weeks`
          : `${days} ${days === 1 ? "day" : "days"}`;
    } else {
      el.per100.textContent = "—";
    }

    if (months === Infinity) {
      el.months.textContent = "Covered";
      el.date.textContent = "Your other income covers your monthly spending.";
      el.note.textContent =
        "Your ongoing income covers your spending, so your savings aren't shrinking. Protect that income source, and keep your cash as a buffer for surprises.";
      setMeter(Infinity, target);
      return;
    }

    el.months.textContent = available <= 0 ? "0 months" : fmtMonths(months);
    el.date.textContent =
      available <= 0
        ? "Your upcoming one-off costs are larger than your available money."
        : `At normal spending, your money lasts until about ${endDate(months)}.`;
    setMeter(months, target);

    // The gap to target, expressed both as a cut and as income to find.
    const neededShortfall = Math.max(available, 0) / target;
    const gap = burn - neededShortfall;

    if (available <= 0) {
      el.note.textContent =
        "Before anything else, list your fixed bills and their due dates, and contact lenders or landlords early if a payment is at risk. Most offer hardship options, but only if you ask before you miss it.";
    } else if (months >= target) {
      el.note.textContent = `You're at or past your ${target}-month target. Keep this cushion intact, and use the time to search for the right role rather than the first one.`;
    } else if (months < 3) {
      el.note.textContent = `Under 3 months is the danger zone. Switching to lean mode now stretches you to ${
        leanMonths === Infinity ? "fully covered" : fmtMonths(leanMonths)
      }. To reach ${target} months you'd need to close a gap of about ${money(gap)} a month — by cutting, adding income, or both.`;
    } else {
      el.note.textContent = `You're short of your ${target}-month target. Closing a gap of about ${money(
        gap
      )} a month gets you there: cut that much, earn that much on the side, or mix the two.`;
    }
  }

  function setMeter(months, target) {
    const scale = Math.max(target * 1.5, 1);
    const pct = months === Infinity ? 100 : Math.min(months / scale, 1) * 100;
    el.fill.style.width = `${pct}%`;
    el.fill.classList.toggle("is-low", months < 3);
    el.fill.classList.toggle("is-ok", months >= target);
    el.targetMark.style.left = `${(target / scale) * 100}%`;
  }

  form.addEventListener("input", recalculate);
  form.addEventListener("change", recalculate);
  recalculate();
});
