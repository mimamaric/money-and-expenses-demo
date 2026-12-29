/* language choice and start */
(() => {
  const JZ = "money-expenses-demo-lang";
  let LG = "";
  try {
    LG = localStorage.getItem(JZ) || "";
  } catch {}
  LG =
    LG ||
    (/^#?(en|sr)$/.test(self.name) ? self.name : "") ||
    (/^(sr|bs|hr|me)/i.test(navigator.language) ? "sr" : "en");
  document.documentElement.lang = LG === "en" ? "en" : "sr-Latn";
  document.querySelectorAll("[data-jez]").forEach((b) => {
    b.setAttribute("aria-pressed", b.dataset.jez === LG);
    b.onclick = (e) => {
      e.stopPropagation();
      if (b.dataset.jez === LG) return;
      self.name = b.dataset.jez;
      try {
        localStorage.setItem(JZ, b.dataset.jez);
      } catch {}
      location.reload();
    };
  });
  document.querySelector("#nap p").textContent =
    LG === "en"
      ? "All people, shops and amounts are made up. Changes last until you reload the page."
      : "Osobe, prodavnice i iznosi su izmišljeni. Promene traju dok ne osvežiš stranicu.";
  if (LG === "en") {
    document.querySelector("#bImp").textContent = "Import CSV";
    document.querySelector("#bAdd").textContent = "New entry";
    document.querySelector("#msg").textContent = "Loading data…";
  }
  (LG === "en" ? appEn : appSr)(LG, demoPodaci(LG));
})();
