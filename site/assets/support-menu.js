(() => {
  "use strict";
  const header = document.querySelector(".topbar");
  const language = document.getElementById("language-button");
  const shell = document.getElementById("homepage-redesign");
  if (!header || !language) return;

  const email = "Not4You.dev@gmail.com";
  const wallets = [
    { coin: "USDT", network: "TRON · TRC20", address: "TFZ2CVMLEREi2XVi876vqUPEf92sJyRmUt" },
    { coin: "USDC", network: "BNB Smart Chain · BEP20", address: "0x01e56B3B459ff2ebcb889c0F5FC721ba3a5787aC" },
  ];
  const cryptoCopy = (globalThis.NotMeterI18n?.withVietnamese || (copy => copy))({
    en: ["Crypto donations", "Copy address", "Address copied", "Copy the address manually.", "Use the network shown for each address.", "Choose a support method."],
    "ja-JP": ["暗号資産で支援", "アドレスをコピー", "コピーしました", "アドレスを手動でコピーしてください。", "各アドレスに表示されたネットワークで送金してください。", "支援方法を選んでください。"],
    "de-DE": ["Krypto-Spenden", "Adresse kopieren", "Adresse kopiert", "Bitte kopiere die Adresse manuell.", "Nutze für jede Adresse das angegebene Netzwerk.", "Wähle eine Unterstützungsmethode."],
    "fr-FR": ["Dons en cryptomonnaie", "Copier l’adresse", "Adresse copiée", "Copiez l’adresse manuellement.", "Utilisez le réseau indiqué pour chaque adresse.", "Choisissez un moyen de soutien."],
    "es-ES": ["Donaciones en criptomonedas", "Copiar dirección", "Dirección copiada", "Copia la dirección manualmente.", "Usa la red indicada para cada dirección.", "Elige cómo apoyar el proyecto."],
    "pt-BR": ["Doações em criptomoedas", "Copiar endereço", "Endereço copiado", "Copie o endereço manualmente.", "Use a rede indicada para cada endereço.", "Escolha como apoiar o projeto."],
    "ru-RU": ["Пожертвования в криптовалюте", "Копировать адрес", "Адрес скопирован", "Скопируйте адрес вручную.", "Используйте сеть, указанную для каждого адреса.", "Выберите способ поддержки."],
  });
  const copy = (globalThis.NotMeterI18n?.withVietnamese || (copy => copy))({
    en: ["Support", "Support NotMeter", "Help us maintain and improve NotMeter.", "Copy the PayPal email, or visit Ko-fi.", "Copy PayPal email", "Open NotMeter on Ko-fi", "Close support panel", "PayPal email copied.", "Copy this email manually:"],
    "zh-TW": ["贊助", "支持 NotMeter", "幫助我們維護並持續改進 NotMeter。", "複製 PayPal 電子郵件，或前往 Ko-fi。", "複製 PayPal 電子郵件", "開啟 NotMeter 的 Ko-fi 頁面", "關閉贊助選單", "已複製 PayPal 電子郵件。", "請手動複製此電子郵件："],
    "ja-JP": ["支援する", "NotMeter を支援", "NotMeter の維持と改善にご協力ください。", "PayPal のメールアドレスをコピーするか、Ko-fi を開いてください。", "PayPal のメールアドレスをコピー", "NotMeter の Ko-fi ページを開く", "支援メニューを閉じる", "PayPal のメールアドレスをコピーしました。", "このメールアドレスを手動でコピーしてください："],
    "de-DE": ["Unterstützen", "NotMeter unterstützen", "Hilf uns, NotMeter zu pflegen und zu verbessern.", "Kopiere die PayPal-E-Mail-Adresse oder besuche Ko-fi.", "PayPal-E-Mail-Adresse kopieren", "NotMeter auf Ko-fi öffnen", "Spendenmenü schließen", "PayPal-E-Mail-Adresse kopiert.", "Diese E-Mail-Adresse manuell kopieren:"],
    "fr-FR": ["Soutenir", "Soutenir NotMeter", "Aidez-nous à maintenir et à améliorer NotMeter.", "Copiez l’adresse e-mail PayPal ou rendez-vous sur Ko-fi.", "Copier l’adresse e-mail PayPal", "Ouvrir NotMeter sur Ko-fi", "Fermer le menu de soutien", "Adresse e-mail PayPal copiée.", "Copiez cette adresse e-mail manuellement :"],
    "es-ES": ["Apoyar", "Apoya a NotMeter", "Ayúdanos a mantener y mejorar NotMeter.", "Copia el correo de PayPal o visita Ko-fi.", "Copiar el correo de PayPal", "Abrir NotMeter en Ko-fi", "Cerrar el menú de apoyo", "Correo de PayPal copiado.", "Copia este correo manualmente:"],
    "pt-BR": ["Apoiar", "Apoie o NotMeter", "Ajude-nos a manter e melhorar o NotMeter.", "Copie o e-mail do PayPal ou visite o Ko-fi.", "Copiar e-mail do PayPal", "Abrir NotMeter no Ko-fi", "Fechar o menu de apoio", "E-mail do PayPal copiado.", "Copie este e-mail manualmente:"],
    "ru-RU": ["Поддержать", "Поддержать NotMeter", "Помогите нам поддерживать и улучшать NotMeter.", "Скопируйте адрес PayPal или перейдите на Ko-fi.", "Скопировать адрес PayPal", "Открыть страницу NotMeter на Ko-fi", "Закрыть меню поддержки", "Адрес PayPal скопирован.", "Скопируйте этот адрес вручную:"],
  });
  const coffee = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h13v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z"/><path d="M17 9h2a3 3 0 0 1 0 6h-2M7 3v2M11 2v3M15 3v2"/></svg>';
  const benefits = {
    en: ["NotMeter is free. Your support covers server costs and funds new features.", "Nickname effect coupon", "Support NotMeter to get a coupon for limited-time nickname effects.", "In NotMeter, open Settings → Nickname Effects to redeem your coupon."],
    "zh-TW": ["NotMeter 提供免費服務。您的贊助將用於伺服器費用與持續開發。", "獲得角色名稱特效兌換券", "贊助 NotMeter 即可獲得兌換券，在限定期間內使用角色名稱特效。", "請至 NotMeter → 設定 → 角色名稱特效，登錄兌換券。"],
    "ja-JP": ["NotMeter は無料でご利用いただけます。ご支援はサーバー費用と継続的な開発に役立てられます。", "名前エフェクトのクーポン", "NotMeter を支援すると、名前エフェクトを一定期間利用できるクーポンを受け取れます。", "NotMeter → 設定 → 名前エフェクトでクーポンを登録できます。"],
    "de-DE": ["NotMeter ist kostenlos. Deine Unterstützung hilft, Serverkosten und die Weiterentwicklung zu finanzieren.", "Gutschein für Namenseffekte erhalten", "Unterstütze NotMeter und erhalte einen Gutschein, der Namenseffekte für einen begrenzten Zeitraum freischaltet.", "Löse deinen Gutschein in NotMeter → Einstellungen → Namenseffekte ein."],
    "fr-FR": ["NotMeter est gratuit. Votre soutien contribue aux frais des serveurs et au développement continu.", "Recevez un coupon d’effets de pseudo", "Soutenez NotMeter et recevez un coupon pour utiliser les effets de pseudo pendant une durée limitée.", "Activez votre coupon dans NotMeter → Paramètres → Effets du pseudo."],
    "es-ES": ["NotMeter es gratuito. Tu apoyo ayuda a cubrir los gastos de los servidores y el desarrollo continuo.", "Recibe un cupón de efectos de nombre", "Apoya a NotMeter y recibe un cupón que desbloquea los efectos de nombre durante un tiempo limitado.", "Canjea tu cupón en NotMeter → Ajustes → Efectos del nombre."],
    "pt-BR": ["O NotMeter é gratuito. Seu apoio ajuda a cobrir os custos dos servidores e o desenvolvimento contínuo.", "Receba um cupom de efeitos do nome", "Apoie o NotMeter e receba um cupom que libera os efeitos do nome por tempo limitado.", "Resgate seu cupom no NotMeter → Configurações → Efeitos do nome."],
    "ru-RU": ["NotMeter бесплатен. Ваша поддержка помогает оплачивать серверы и дальнейшую разработку.", "Получите купон на эффекты имени", "Поддержите NotMeter и получите купон, открывающий эффекты имени на ограниченный срок.", "Активируйте купон в NotMeter → Настройки → Эффекты имени."],
    vi: ["NotMeter hoàn toàn miễn phí. Sự ủng hộ của bạn giúp trang trải chi phí máy chủ và duy trì việc phát triển.", "Nhận mã kích hoạt hiệu ứng tên", "Ủng hộ NotMeter để nhận mã kích hoạt hiệu ứng tên trong thời gian giới hạn.", "Nhập mã tại NotMeter → Cài đặt → Hiệu ứng tên."],
  };
  const methodsHeading = {
    en: "Ways to support", "zh-TW": "贊助方式", "ja-JP": "支援方法", "de-DE": "So kannst du helfen",
    "fr-FR": "Comment nous soutenir", "es-ES": "Formas de apoyar", "pt-BR": "Como apoiar",
    "ru-RU": "Способы поддержки", vi: "Cách ủng hộ",
  };
  const icons = {
    paypal: '<svg viewBox="0 0 32 32"><path fill="#1844a3" d="M9.2 2C8.5 2 8 2.45 7.9 3.1L3.8 27H10l1.4-8.7H16c6.1 0 9.9-3.1 10.7-9.5C27.3 4.1 24 2 18.4 2z"/><path fill="#12a9ef" d="M13 9h8c6.8 0 9.1 3.6 7.2 9-1.3 4-4.3 6.1-9.3 6.1h-2.3L15.5 30H9l3.2-20q.1-1 .8-1"/><path fill="#092676" d="M13 9h8q3.6 0 5.5 1.1-1.6 8.2-10.5 8.2h-5l1.2-8.3q.1-1 .8-1"/></svg>',
    kofi: '<svg viewBox="0 0 34 30"><path fill="white" fill-rule="evenodd" d="M3 5h22a8 8 0 1 1 0 16h-2c-.6 3-2 4-5 4H9c-5 0-6-2-6-5L2 7q0-2 1-2m21 4v8h1a4 4 0 0 0 0-8Z"/><path fill="#fa534e" d="M13.2 21 7 15c-3.9-4.6 2.2-9 6.2-5 3.9-4 9.8.4 6.1 5z"/></svg>',
    USDT: '<svg viewBox="0 0 32 32"><path fill="white" d="M6 5.8h20V10h-7.6v15.7h-4.8V10H6Z"/><ellipse cx="16" cy="15.3" rx="12" ry="2.5" stroke="white" fill="none" stroke-width="1.25"/></svg>',
    USDC: '<svg viewBox="0 0 32 32" fill="none" stroke="white" stroke-width="1.9" stroke-linecap="round"><path d="M11 4.8a12.3 12.3 0 0 0 0 22.4M21 4.8a12.3 12.3 0 0 1 0 22.4M20.7 12.6q-1.1-3.2-4.7-3.2c-5.8 0-6.4 5.9-.1 6.5 6.9.6 6 6.9 0 6.9q-4 0-5.1-3.6M16 6.9v2.4m0 13.7v2.2"/></svg>',
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1"/></svg>',
    open: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.2"/></svg>',
  };
  const anchor = document.createElement("div");
  anchor.className = "nm-support s-menu-anchor";
  anchor.hidden = true;
  anchor.innerHTML = `<button type="button" class="s-trigger" aria-expanded="false" aria-haspopup="dialog" aria-controls="support-panel">${coffee}<span></span></button>`;
  if (shell) {
    anchor.slot = "support-menu";
    shell.append(anchor);
  } else language.closest(".language-select-wrap").before(anchor);
  const trigger = anchor.querySelector("button");
  const shade = document.createElement("div");
  shade.className = "s-menu-shade";
  shade.hidden = true;
  const panel = document.createElement("section");
  panel.className = "nm-support s-menu-panel";
  panel.id = "support-panel";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", "support-title");
  panel.innerHTML = `
    <button type="button" class="s-close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
    <div class="s-cover">
      <div class="s-intro">
        <h2 id="support-title"></h2>
        <p class="s-description"></p>
      </div>
      <section class="s-benefit" aria-labelledby="support-benefit-title">
        <span class="s-nickname">Not4You</span>
        <h3 id="support-benefit-title"></h3>
        <p class="s-benefit-description"></p><p class="s-benefit-redeem"></p>
      </section>
    </div>
    <section class="s-options" aria-labelledby="support-methods-title">
      <h3 id="support-methods-title"></h3>
      <div class="s-method">
        <span class="s-mark paypal" aria-hidden="true">${icons.paypal}</span>
        <span class="s-copy"><strong>PayPal</strong><span class="s-address">${email}</span></span>
        <button type="button" class="s-action" data-support-copy>${icons.copy}</button>
      </div>
      <div class="s-method">
        <span class="s-mark kofi" aria-hidden="true">${icons.kofi}</span>
        <span class="s-copy"><strong>Ko-fi</strong><span class="s-address">ko-fi.com/notmeter</span></span>
        <a class="s-action kofi" href="https://ko-fi.com/notmeter" target="_blank" rel="noopener noreferrer">${icons.open}</a>
      </div>
      <section class="s-crypto" hidden aria-labelledby="support-crypto-title">
        <h4 id="support-crypto-title"></h4>
        ${wallets.map((wallet, index) => `
          <div class="s-wallet">
            <span class="s-mark ${wallet.coin}" aria-hidden="true">${icons[wallet.coin]}</span>
            <div class="s-wallet-heading"><strong>${wallet.coin}</strong><span>${wallet.network}</span></div>
            <button type="button" class="s-action" data-wallet-copy="${index}">${icons.copy}</button>
            <code class="s-wallet-address" dir="ltr">${wallet.address}</code>
          </div>`).join("")}
        <p class="s-crypto-note">${icons.info}<span></span></p>
      </section>
      <div class="s-status" role="status" aria-live="polite"></div>
    </section>`;
  document.body.append(shade, panel);
  const close = panel.querySelector(".s-close");
  const copyButton = panel.querySelector("[data-support-copy]");
  const kofi = panel.querySelector("a");
  const status = panel.querySelector(".s-status");
  const crypto = panel.querySelector(".s-crypto");
  const walletButtons = [...panel.querySelectorAll("[data-wallet-copy]")];
  let locale = "";
  let words = copy.en;
  let cryptoWords = cryptoCopy.en;

  const nickname = panel.querySelector(".s-nickname");
  const preview = new Image();
  preview.addEventListener("load", () => {
    nickname.style.backgroundImage = `url("${preview.src}")`;
    nickname.classList.add("is-ready");
  });
  preview.addEventListener("error", () => preview.removeAttribute("src"));
  let statusTimer;
  let copySequence = 0;

  function positionPanel() {
    if (panel.hidden) return;
    const rect = trigger.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) { setOpen(false); return; }
    const center = (document.documentElement.clientWidth - panel.offsetWidth) / 2;
    panel.style.top = `${Math.max(16, Math.min(rect.bottom + 12, innerHeight - panel.offsetHeight - 16))}px`;
    panel.style.left = `${Math.max(16, Math.round(center))}px`;
  }
  function resetStatus() {
    clearTimeout(statusTimer);
    status.textContent = "";
    status.classList.remove("s-manual");
    for (const button of [copyButton, ...walletButtons]) button.classList.remove("is-copied");
  }
  function setOpen(open, restoreFocus = false) {
    panel.hidden = shade.hidden = !open || anchor.hidden;
    trigger.setAttribute("aria-expanded", String(!panel.hidden));
    copySequence++;
    resetStatus();
    if (!panel.hidden) {
      if (!preview.src) preview.src = "./assets/support-nebula.webp?v=20261229-nebula";
      panel.scrollTop = 0;
      positionPanel();
      if (!panel.hidden) close.focus({ preventScroll: true });
    } else if (restoreFocus && !anchor.hidden) trigger.focus({ preventScroll: true });
  }
  function render() {
    const selected = globalThis.NotMeterI18n?.normalize(document.documentElement.lang) || globalThis.NotMeterI18n?.read() || "en";
    if (selected === locale) return;
    locale = selected;
    setOpen(false);
    anchor.hidden = locale === "ko";
    header.classList.toggle("has-support-menu", !anchor.hidden);
    words = copy[locale] || copy.en;
    const benefit = benefits[locale] || benefits.en;
    cryptoWords = cryptoCopy[locale] || cryptoCopy.en;
    crypto.hidden = locale === "ko" || locale === "zh-TW";
    trigger.querySelector("span").textContent = words[0];
    trigger.setAttribute("aria-label", words[0]);
    panel.querySelector("h2").textContent = words[1];
    panel.querySelector(".s-description").textContent = benefit[0];
    panel.querySelector("#support-benefit-title").textContent = benefit[1];
    panel.querySelector(".s-benefit-description").textContent = benefit[2];
    panel.querySelector(".s-benefit-redeem").textContent = benefit[3];
    panel.querySelector("#support-methods-title").textContent = methodsHeading[locale] || methodsHeading.en;
    crypto.querySelector("h4").textContent = cryptoWords[0];
    crypto.querySelector(".s-crypto-note span").textContent = cryptoWords[4];
    walletButtons.forEach((button, index) => {
      button.title = cryptoWords[1];
      button.setAttribute("aria-label", `${cryptoWords[1]} · ${wallets[index].coin} · ${wallets[index].network}`);
    });
    for (const [element, text] of [[copyButton, words[4]], [kofi, words[5]], [close, words[6]]]) {
      element.setAttribute("aria-label", text);
      element.title = text;
    }
  }

  shade.addEventListener("click", () => setOpen(false, true));
  trigger.addEventListener("click", () => setOpen(panel.hidden));
  close.addEventListener("click", () => setOpen(false, true));
  document.addEventListener("pointerdown", event => {
    if (!panel.hidden && event.target !== shade && !panel.contains(event.target) && !anchor.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (panel.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false, true);
    } else if (event.key === "Tab" && event.shiftKey && document.activeElement === close) {
      event.preventDefault();
      setOpen(false, true);
    } else if (event.key === "Tab" && !event.shiftKey && document.activeElement === (crypto.hidden ? kofi : walletButtons.at(-1))) {
      event.preventDefault();
      setOpen(false, true);
    }
  });
  panel.addEventListener("focusout", event => {
    if (event.relatedTarget && !panel.contains(event.relatedTarget) && !anchor.contains(event.relatedTarget)) setOpen(false);
  });
  async function copyValue(button, value, success, failure) {
    const request = ++copySequence;
    resetStatus();
    try {
      await navigator.clipboard.writeText(value);
      if (request !== copySequence) return;
      button.classList.add("is-copied");
      status.textContent = success;
      statusTimer = setTimeout(resetStatus, 2200);
    } catch {
      if (request !== copySequence) return;
      status.classList.add("s-manual");
      status.textContent = `${failure} ${value}`;
      const range = document.createRange();
      range.selectNodeContents(button.parentElement.querySelector(".s-address, .s-wallet-address"));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
  }
  copyButton.addEventListener("click", () => copyValue(copyButton, email, words[7], words[8]));
  walletButtons.forEach((button, index) => button.addEventListener("click", () => {
    const wallet = wallets[index];
    copyValue(button, wallet.address, `${wallet.coin} · ${wallet.network} · ${cryptoWords[2]}`, cryptoWords[3]);
  }));
  addEventListener("resize", positionPanel);
  addEventListener("scroll", positionPanel, { passive: true });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  render();
})();
