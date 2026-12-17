// Paid systems — one place to set prices, checkout links and downloads.
//
// To launch a product: paste its Stripe Payment Link into checkoutUrl.
// Until checkoutUrl is filled in, every "Buy" button for that product sends
// people to the email list instead, so the page is safe to publish early.
//
// To add a new system: copy the "runway" entry, give it a new key (e.g. "investing"),
// then copy systems/runway-system.html and change data-product="runway" to the new key.

window.BI_PRODUCTS = {
  runway: {
    name: "The Runway System",
    price: "US$29",
    checkoutUrl: "", // e.g. "https://buy.stripe.com/xxxxxxxx"
    // Shown on the thank-you page after payment. Use share links from Google Drive or Dropbox
    // (set to "Anyone with the link can view"). Leave a url empty to hide that button.
    downloads: [
      { label: "Runway Tracker (Excel)", url: "" },
      { label: "30-Day Job-Loss Playbook (PDF)", url: "" },
      { label: "Walkthrough videos", url: "" },
    ],
  },
};

document.addEventListener("DOMContentLoaded", () => {
  const products = window.BI_PRODUCTS || {};
  const root = document.querySelector("[data-site-root]")?.getAttribute("data-site-root") || "";

  // Buy buttons: <a data-buy="runway">
  document.querySelectorAll("[data-buy]").forEach((btn) => {
    const p = products[btn.dataset.buy];
    if (!p) return;
    if (p.checkoutUrl) {
      btn.href = p.checkoutUrl;
      btn.textContent = btn.dataset.label || `Get it for ${p.price} →`;
    } else {
      btn.href = `${root}index.html#join`;
      btn.textContent = "Join the list to get it first →";
    }
  });

  // Prices: <span data-price="runway">
  document.querySelectorAll("[data-price]").forEach((el) => {
    const p = products[el.dataset.price];
    if (p) el.textContent = p.price;
  });

  // Downloads on the thank-you page: <div data-downloads="runway">
  document.querySelectorAll("[data-downloads]").forEach((box) => {
    const p = products[box.dataset.downloads];
    if (!p) return;
    const ready = p.downloads.filter((d) => d.url);
    if (!ready.length) return; // keep the fallback message already in the HTML
    box.innerHTML = "";
    ready.forEach((d) => {
      const a = document.createElement("a");
      a.className = "btn btn-primary btn-block";
      a.href = d.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = `Download: ${d.label} ↓`;
      box.appendChild(a);
    });
  });
});
