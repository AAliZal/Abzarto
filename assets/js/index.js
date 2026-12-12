(() => {
  "use strict";

  /* ===================== داده‌های دسته‌بندی ===================== */
  const CATEGORIES = [
    { name: "محاسبات و تبدیل", icon: "🧮", tools: [
      ["ماشین حساب", "🧮", "calculator.html", "محاسبه جمع تفریق ضرب تقسیم درصد"],
      ["تولید کد", "🔑", "code_generator.html", "پسورد رمز کد امنیتی"],
      ["تبدیل اعداد به حروف", "🔢", "number_to_words.html", "عدد حرف نوشتن"],
      ["مبدل واحد", "📐", "unit_conversion.html", "واحد طول وزن دما"],
      ["سود سپرده", "🏦", "deposit_interest.html", "بانک سود سود مرکب"],
      ["هندسه", "📐", "geometry.html", "مساحت محیط حجم شکل"],
      ["فاصله زمانی", "⏱️", "time_interval.html", "اختلاف ساعت تاریخ"],
      ["فاصله شهرها", "📍", "distance_between_cities.html", "کیلومتر مسیر شهر"],
      ["خط‌کش", "📏", "ruler.html", "اندازه‌گیری طول"],
      ["شماره ملی", "🔢", "national_ID_number.html", "کد ملی اعتبارسنجی"]
    ]},
    { name: "نقشه و جهت‌یابی", icon: "🧭", tools: [
      ["اطراف من", "📌", "around_me.html", "مکان نزدیک اطراف"],
      ["قطب‌نما", "🧭", "compass.html", "جهت شمال قبله"],
      ["نقشه BRT", "🚍", "BRT_map.html", "اتوبوس تندرو تهران"],
      ["نقشه مترو", "🚇", "metro_map.html", "مترو تهران خط"],
      ["جهان‌نما", "🌍", "world.html", "کشور پرچم نقشه جهان"],
      ["آب و هوا", "☔", "weather.html", "هوا دما بارش پیش‌بینی"]
    ]},
    { name: "خودرو و حمل‌ونقل", icon: "🚗", tools: [
      ["پلاک‌یاب", "🚘", "license_plate.html", "پلاک خودرو شهر استان"],
      ["نمره منفی", "📉", "penalty_point.html", "گواهینامه تخلف"],
      ["جریمه‌ها", "🚗", "traffic_offenses.html", "جریمه رانندگی مبلغ"],
      ["سرعت‌سنج", "🏁", "speedometer.html", "سرعت GPS مسافت"]
    ]},
    { name: "سلامت و پزشکی", icon: "🩺", tools: [
      ["شماره‌های ضروری", "📞", "emergency_Numbers.html", "اورژانس آتش‌نشانی پلیس"],
      ["تست شنوایی", "👂", "hearing_test.html", "شنوایی فرکانس گوش"],
      ["تست بینایی", "👁️", "vision_test.html", "چشم بینایی دید"],
      ["ارزش غذایی", "🥗", "nutritional_value_table.html", "کالری غذا ویتامین"],
      ["داروخانه", "💊", "pharmacy.html", "دارو کاربرد مصرف"]
    ]},
    { name: "علمی و اندازه‌گیری", icon: "🔬", tools: [
      ["جدول تناوبی", "⚗️", "periodic_table.html", "عنصر شیمی جدول"],
      ["نورسنج", "☀️", "light_meter.html", "لوکس روشنایی نور"],
      ["صداسنج", "🎤", "sound_level_meter.html", "دسی‌بل صدا نویز"],
      ["لرزه‌نگار", "📊", "seismograph.html", "لرزش شتاب‌سنج زلزله"],
      ["نقاله", "📐", "conveyor.html", "زاویه شیب اندازه‌گیری"]
    ]},
    { name: "سرگرمی و بازی", icon: "🎲", tools: [
      ["چرخ شانس", "🎰", "circle_of_luck.html", "قرعه‌کشی انتخاب تصادفی"],
      ["تاس مجازی", "🎲", "dice.html", "تاس شماره شانس"],
      ["شیر یا خط", "🦁", "heads_or_tails.html", "سکه شرط باخت"],
      ["چالش بینایی", "👁️", "visual_challenge.html", "بازی رنگ تفاوت"]
    ]},
    { name: "متن و نوشتن", icon: "📝", tools: [
      ["شمارنده کاراکتر", "🔠", "character_counter.html", "حرف کلمه جمله شمارش"],
      ["تست سرعت تایپ", "⌨️", "typing_speed_test.html", "تایپ کلمه در دقیقه"],
      ["یادداشت‌ها", "📝", "note.html", "نوشتن یادداشت دفتر"]
    ]},
    { name: "زمان و تایمر", icon: "⏱️", tools: [
      ["کرنومتر", "⏱️", "stopwatch.html", "زمان دور ثبت"],
      ["زمان‌سنج", "⏲️", "timer.html", "شمارش معکوس هشدار"]
    ]},
    { name: "صدا و موسیقی", icon: "🎵", tools: [
      ["برش موسیقی", "✂️", "music_cut.html", "بریدن فایل صوتی"]
    ]},
    { name: "طراحی و رنگ", icon: "🎨", tools: [
      ["رنگ‌شناس", "🎨", "color_specialist.html", "رنگ کد RGB پیکسل"],
      ["بوم نقاشی", "🖌️", "painting_canvas.html", "نقاشی کشیدن طراحی"]
    ]},
    { name: "ابزارهای دیجیتال", icon: "📱", tools: [
      ["بارکد ساز", "📱", "barcode_generator.html", "QR کد ساخت"],
      ["بارکد خوان", "📷", "barcode_scanner.html", "اسکن QR بارکد"],
      ["شمارنده", "🔢", "counter.html", "شمارش تسبیح تعداد"],
      ["ناظر سیستم", "💻", "system_monitor.html", "باتری حافظه شبکه"],
      ["کم کردن حجم", "📼", "video_and_photo_size_reducer.html", "فشرده‌سازی عکس فیلم"]
    ]},
    { name: "مذهبی و فرهنگی", icon: "☪️", tools: [
      ["فال حافظ", "🍀", "hafez.html", "فال شعر حافظ"],
      ["قرآن کریم", "📖", "quran.html", "سوره آیه ترجمه"],
      ["اوقات شرعی", "🕌", "religious_prayer_times.html", "اذان نماز قبله"]
    ]}
  ];

  /* ===================== نرمال‌سازی متن ===================== */
  const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
  const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

  function normalizeText(value) {
    let text = String(value == null ? "" : value);

    try { text = text.normalize("NFKC"); } catch (_) {}

    return text
      .toLowerCase()
      // یکسان‌سازی حروف عربی/فارسی
      .replace(/[يىئ]/g, "ی")
      .replace(/ك/g, "ک")
      .replace(/[ۀة]/g, "ه")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ؤ/g, "و")
      // اعداد فارسی و عربی → انگلیسی
      .replace(/[٠-٩]/g, digit => String(AR_DIGITS.indexOf(digit)))
      .replace(/[۰-۹]/g, digit => String(FA_DIGITS.indexOf(digit)))
      // حذف اعراب و کشیده
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      // نیم‌فاصله و کنترل‌ها → فاصله
      .replace(/[\u200c\u200d\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, " ")
      // علائم فارسی/عربی → فاصله
      .replace(/[\u060C\u061B\u061F\u066A-\u066D\u06D4]/g, " ")
      // هر چیز غیرحرف/عدد/فاصله → فاصله
      .replace(/[^\w\u0600-\u06FF\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* ===================== ساخت ایندکس ابزارها ===================== */
  const TOOLS = [];
  const TOOL_BY_FILE = new Map();

  CATEGORIES.forEach((category, categoryIndex) => {
    category.tools.forEach(([title, icon, file, keywords]) => {
      const tool = {
        title,
        icon,
        file,
        keywords,
        category: category.name,
        categoryIndex
      };

      tool.titleKey = normalizeText(title);
      tool.categoryKey = normalizeText(category.name);
      tool.haystack = normalizeText(`${title} ${keywords} ${category.name} ${file}`);
      tool.haystackCompact = tool.haystack.replace(/ /g, "");

      TOOLS.push(tool);
      TOOL_BY_FILE.set(file, tool);
    });
  });

  const VALID_FILES = new Set(TOOL_BY_FILE.keys());

  /* ===================== ابزارهای DOM ===================== */
  const byId = id => document.getElementById(id);

  const results = byId("results");
  const emptyBox = byId("empty");
  const chips = byId("chips");
  const search = byId("search");
  const searchClear = byId("searchClear");
  const quickGrid = byId("quickGrid");
  const quickEmpty = byId("quickEmpty");
  const quickSection = byId("quickSection");
  const featuredCard = byId("featuredCard");

  if (!results || !emptyBox || !chips || !search || !searchClear) return;

  /* ===================== ذخیره‌سازی محلی ===================== */
  function readArray(key, fallback = []) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "null");
      return Array.isArray(value)
        ? value.filter(file => typeof file === "string" && VALID_FILES.has(file))
        : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeArray(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
  }

  /* ===================== وضعیت ===================== */
  let activeCategory = "all";
  let favorites = [...new Set(readArray("toolFavorites"))];
  let recents = [...new Set(readArray("toolRecents"))].slice(0, 6);

  const formatNumber = value => Number(value).toLocaleString("fa-IR");

  /* ===================== ساخت عناصر ===================== */
  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function createCard(tool) {
    const article = createElement("article", "tool");

    const link = createElement("a", "tool-main");
    link.href = `pages/${tool.file}`;
    link.dataset.file = tool.file;
    link.setAttribute("aria-label", `${tool.title}؛ ${tool.category}`);

    link.append(
      createElement("span", "tool-icon", tool.icon),
      createElement("span", "tool-name", tool.title),
      createElement("span", "tool-cat", tool.category)
    );

    const isFavorite = favorites.includes(tool.file);
    const star = createElement("button", `star${isFavorite ? " on" : ""}`, isFavorite ? "★" : "☆");
    star.type = "button";
    star.dataset.star = tool.file;
    star.setAttribute("aria-pressed", String(isFavorite));
    star.setAttribute(
      "aria-label",
      isFavorite
        ? `حذف ${tool.title} از علاقه‌مندی‌ها`
        : `افزودن ${tool.title} به علاقه‌مندی‌ها`
    );

    article.append(link, star);
    return article;
  }

  /* ===================== جست‌وجو ===================== */
  function relevance(tool, query, terms) {
    let score = 0;
    const title = tool.titleKey;

    if (title === query) score += 1000;
    else if (title.startsWith(query)) score += 600;
    else if (title.includes(query)) score += 400;
    else if (terms.every(term => title.includes(term))) score += 250;

    if (tool.haystack.includes(query)) score += 100;
    if (tool.categoryKey.includes(query)) score += 40;

    // عنوان‌های کوتاه‌تر کمی اولویت دارند
    score -= title.length * 0.1;
    return score;
  }

  function findTools(normalizedQuery) {
    const terms = normalizedQuery.split(" ").filter(Boolean);
    const compactQuery = terms.join("");
    const found = [];

    TOOLS.forEach(tool => {
      const byTerms = terms.every(term => tool.haystack.includes(term));
      const byCompact = compactQuery.length > 1 && tool.haystackCompact.includes(compactQuery);
      if (!byTerms && !byCompact) return;

      found.push({ tool, score: relevance(tool, normalizedQuery, terms) });
    });

    found.sort((a, b) => b.score - a.score || a.tool.title.localeCompare(b.tool.title, "fa"));
    return found.map(item => item.tool);
  }

  /* ===================== رندر ===================== */
  function render() {
    const rawQuery = search.value;
    const query = normalizeText(rawQuery);
    const searching = query.length > 0;

    results.textContent = "";
    let shown = 0;

    if (searching) {
      /* جست‌وجو همیشه روی کل کاتالوگ انجام می‌شود */
      const matched = findTools(query);
      shown = matched.length;

      if (shown > 0) {
        const group = createElement("section", "group");

        const head = createElement("div", "group-head");
        const heading = createElement("h3");
        heading.append(
          createElement("span", "group-icon", "🔎"),
          document.createTextNode("نتایج جست‌وجو")
        );
        head.append(
          heading,
          createElement("span", "group-count", `${formatNumber(shown)} ابزار`)
        );

        const grid = createElement("div", "grid");
        matched.forEach(tool => grid.appendChild(createCard(tool)));

        group.append(head, grid);
        results.appendChild(group);
      }
    } else {
      CATEGORIES.forEach((category, categoryIndex) => {
        if (activeCategory !== "all" && Number(activeCategory) !== categoryIndex) return;

        const items = TOOLS.filter(tool => tool.categoryIndex === categoryIndex);
        if (items.length === 0) return;

        shown += items.length;

        const group = createElement("section", "group");

        const head = createElement("div", "group-head");
        const heading = createElement("h3");
        heading.append(
          createElement("span", "group-icon", category.icon),
          document.createTextNode(category.name)
        );
        head.append(
          heading,
          createElement("span", "group-count", `${formatNumber(items.length)} ابزار`)
        );

        const grid = createElement("div", "grid");
        items.forEach(tool => grid.appendChild(createCard(tool)));

        group.append(head, grid);
        results.appendChild(group);
      });
    }

    emptyBox.hidden = shown > 0;

    if (shown === 0) {
      const title = emptyBox.querySelector("h3");
      const description = emptyBox.querySelector("p");

      if (title) title.textContent = searching ? "چیزی پیدا نشد" : "ابزاری موجود نیست";
      if (description) {
        description.textContent = searching
          ? "ابزاری با این عبارت پیدا نشد. املای کلمه را بررسی کن یا عبارت کوتاه‌تری بنویس."
          : "در این دسته ابزاری وجود ندارد.";
      }
    }

    updateCategoryChips();
  }

  function updateCategoryChips() {
    chips.querySelectorAll(".chip").forEach(chip => {
      const isActive = chip.dataset.cat === activeCategory;
      chip.classList.toggle("active", isActive);
      chip.setAttribute("aria-pressed", String(isActive));
    });
  }

  function renderChips() {
    chips.textContent = "";

    const allButton = createElement("button", "chip active", "✨ همه");
    allButton.type = "button";
    allButton.dataset.cat = "all";
    allButton.setAttribute("aria-pressed", "true");
    chips.appendChild(allButton);

    CATEGORIES.forEach((category, index) => {
      const button = createElement("button", "chip", `${category.icon} ${category.name}`);
      button.type = "button";
      button.dataset.cat = String(index);
      button.setAttribute("aria-pressed", "false");
      chips.appendChild(button);
    });
  }

  /* ===================== رویدادهای جست‌وجو ===================== */
  function handleSearchChange() {
    const hasQuery = normalizeText(search.value).length > 0;

    if (hasQuery) activeCategory = "all";

    searchClear.classList.toggle("show", search.value.length > 0);
    render();
  }

  function clearSearch(focus = true) {
    search.value = "";
    activeCategory = "all";
    searchClear.classList.remove("show");
    render();
    if (focus) search.focus();
  }

  search.addEventListener("input", handleSearchChange);
  search.addEventListener("search", handleSearchChange);
  search.addEventListener("change", handleSearchChange);
  search.addEventListener("compositionend", handleSearchChange);
  search.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.preventDefault();
      clearSearch();
    }
  });

  searchClear.addEventListener("click", () => clearSearch());

  /* ===================== دسته‌ها ===================== */
  chips.addEventListener("click", event => {
    const button = event.target.closest(".chip");
    if (!button) return;

    activeCategory = button.dataset.cat || "all";
    search.value = "";
    searchClear.classList.remove("show");
    render();
  });

  /* ===================== کلیک‌های سراسری (علاقه‌مندی و بازدید) ===================== */
  document.addEventListener("click", event => {
    const star = event.target.closest("[data-star]");
    if (star) {
      event.preventDefault();
      event.stopPropagation();

      const file = star.dataset.star;
      if (!VALID_FILES.has(file)) return;

      favorites = favorites.includes(file)
        ? favorites.filter(item => item !== file)
        : favorites.concat(file);

      writeArray("toolFavorites", favorites);

      const tool = TOOL_BY_FILE.get(file);
      const active = favorites.includes(file);

      star.classList.toggle("on", active);
      star.textContent = active ? "★" : "☆";
      star.setAttribute("aria-pressed", String(active));
      star.setAttribute(
        "aria-label",
        active
          ? `حذف ${tool.title} از علاقه‌مندی‌ها`
          : `افزودن ${tool.title} به علاقه‌مندی‌ها`
      );
      return;
    }

    const link = event.target.closest("a[data-file]");
    if (link) {
      const file = link.dataset.file;
      if (!VALID_FILES.has(file)) {
        event.preventDefault();
        return;
      }

      recents = [file, ...recents.filter(item => item !== file)].slice(0, 6);
      writeArray("toolRecents", recents);
    }
  });

  /* ===================== دسترسی سریع ===================== */
  function renderQuick() {
    if (!quickGrid || !quickSection || !quickEmpty) return;

    const items = recents
      .map(file => TOOL_BY_FILE.get(file))
      .filter(Boolean)
      .slice(0, 4);

    quickSection.hidden = items.length === 0;
    quickEmpty.hidden = items.length > 0;
    quickGrid.textContent = "";

    items.forEach(tool => {
      const link = createElement("a", "quick-item");
      link.href = `pages/${tool.file}`;
      link.dataset.file = tool.file;
      link.append(
        createElement("span", "quick-icon", tool.icon),
        createElement("span", "quick-name", tool.title)
      );
      quickGrid.appendChild(link);
    });
  }

  const clearRecent = byId("clearRecent");
  if (clearRecent) {
    clearRecent.addEventListener("click", () => {
      recents = [];
      writeArray("toolRecents", recents);
      renderQuick();
    });
  }

  /* ===================== پیشنهاد روز ===================== */
  function dayKey() {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function renderFeatured() {
    if (!featuredCard || TOOLS.length === 0) return;

    const today = dayKey();
    let saved = null;

    try { saved = JSON.parse(localStorage.getItem("dailyPick") || "null"); } catch (_) {}

    let tool = saved && saved.day === today ? TOOL_BY_FILE.get(saved.file) : null;

    if (!tool) {
      const seed = today.split("").reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 7);
      tool = TOOLS[seed % TOOLS.length];
      try {
        localStorage.setItem("dailyPick", JSON.stringify({ day: today, file: tool.file }));
      } catch (_) {}
    }

    if (!tool) return;

    featuredCard.href = `pages/${tool.file}`;
    featuredCard.dataset.file = tool.file;

    const icon = byId("featuredIcon");
    const title = byId("featuredTitle");
    const description = byId("featuredDesc");

    if (icon) icon.textContent = tool.icon;
    if (title) title.textContent = tool.title;
    if (description) description.textContent = `دسترسی سریع به ${tool.title} در بخش ${tool.category}`;
  }

  /* ===================== ساعت و تاریخ ===================== */
  const toFa = value => String(value).replace(/\d/g, digit => FA_DIGITS[Number(digit)]);

  function tick() {
    const now = new Date();

    const clock = byId("clock");
    const date = byId("clockDate");
    const weekday = byId("clockWeekday");
    const greeting = byId("greeting");

    if (clock) {
      clock.textContent = toFa(
        `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
      );
    }

    if (date) {
      date.textContent = new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric"
      }).format(now);
    }

    if (weekday) {
      weekday.textContent = new Intl.DateTimeFormat("fa-IR", { weekday: "long" }).format(now);
    }

    if (greeting) {
      greeting.textContent =
        now.getHours() < 12 ? "صبح بخیر 👋" :
        now.getHours() < 18 ? "وقت بخیر 👋" :
        "شب بخیر 👋";
    }
  }

  /* ===================== تم و موسیقی ===================== */
  function paintTheme() {
    const dark = document.body.classList.contains("dark");
    const icon = byId("themeIcon");
    const meta = document.querySelector('meta[name="theme-color"]');

    if (icon) icon.textContent = dark ? "☀️" : "🌙";
    if (meta) meta.setAttribute("content", dark ? "#07202a" : "#0a8f9c");
  }

  function paintMusic() {
    let enabled = true;
    try { enabled = localStorage.getItem("app_music_enabled") !== "false"; } catch (_) {}

    const icon = byId("musicIcon");
    const button = byId("musicBtn");

    if (icon) icon.textContent = enabled ? "🎵" : "🔇";
    if (button) button.classList.toggle("muted", !enabled);
  }

  const themeButton = byId("themeBtn");
  if (themeButton) {
    themeButton.addEventListener("click", () => {
      if (window.ToolsApp) window.ToolsApp.toggleTheme();
      else document.body.classList.toggle("dark");
      paintTheme();
    });
  }

  const musicButton = byId("musicBtn");
  if (musicButton) {
    musicButton.addEventListener("click", () => {
      if (window.ToolsApp) window.ToolsApp.toggleMusic();
      paintMusic();
    });
  }

  /* ===================== متن‌های پویا ===================== */
  const heroSub = document.querySelector(".hero-sub");
  if (heroSub) {
    heroSub.textContent = `${toFa(TOOLS.length)} ابزار کاربردی؛ از محاسبه و تبدیل تا نقشه، سلامت و سرگرمی.`;
  }

  const footer = document.querySelector(".foot");
  if (footer) {
    const spans = footer.querySelectorAll("span");
    if (spans.length >= 3) spans[2].textContent = `نسخه ۱٫۰ · ${toFa(TOOLS.length)} ابزار`;
  }

  /* ===================== شروع ===================== */
  renderChips();
  render();
  renderQuick();
  renderFeatured();
  tick();

  window.setInterval(tick, 15000);

  paintTheme();
  paintMusic();
})();