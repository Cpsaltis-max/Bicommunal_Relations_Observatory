// Social Media Monitoring — renders data/social-media-monitoring.json
(function () {
  var labels = {
    en: { gc: "Greek Cypriot accounts", tc: "Turkish Cypriot accounts", intl: "International accounts",
      aggregators: "Aggregator / graphic pages (lower weight)", latest: "Latest covered day",
      archive: "Archive — choose a day", gaps: "Coverage and access gaps",
      loading: "Loading the latest social scan…",
      none: "No items surfaced for this community on this day (not proof that none were published).",
      original: "Post link",
      note: "Public Pages and accounts only. Each side's own terms — including names and titles used for institutions that are not internationally recognised — are reported as attributed claims; reproducing them does not imply acceptance or recognition by the observatory, whose own voice is neutral. Facebook counts are a floor, not a census; X is read over a curated account list via a logged-in browser session; Stories expire in 24 hours and are supplementary. “None surfaced” is not proof that nothing was published." },
    el: { gc: "Ελληνοκυπριακοί λογαριασμοί", tc: "Τουρκοκυπριακοί λογαριασμοί", intl: "Διεθνείς λογαριασμοί",
      aggregators: "Σελίδες συγκέντρωσης / γραφικών (χαμηλότερο βάρος)", latest: "Τελευταία ημέρα κάλυψης",
      archive: "Αρχείο — επιλέξτε ημέρα", gaps: "Κενά κάλυψης και πρόσβασης",
      loading: "Φόρτωση της τελευταίας σάρωσης κοινωνικών δικτύων…",
      none: "Δεν εντοπίστηκαν αναρτήσεις για αυτή την κοινότητα αυτή την ημέρα (δεν αποδεικνύει ότι δεν δημοσιεύτηκαν).",
      original: "Σύνδεσμος ανάρτησης",
      note: "Μόνο δημόσιες σελίδες και λογαριασμοί. Οι όροι κάθε πλευράς — συμπεριλαμβανομένων ονομάτων και τίτλων για θεσμούς που δεν αναγνωρίζονται διεθνώς — αναφέρονται ως αποδιδόμενοι ισχυρισμοί· η αναπαραγωγή τους δεν συνεπάγεται αποδοχή ή αναγνώριση από το παρατηρητήριο, του οποίου η φωνή είναι ουδέτερη. Οι αριθμοί του Facebook είναι κατώτατο όριο, όχι απογραφή· το X διαβάζεται από επιλεγμένη λίστα λογαριασμών μέσω συνδεδεμένης συνεδρίας· οι ιστορίες λήγουν σε 24 ώρες. Το «δεν εντοπίστηκαν» δεν αποδεικνύει ότι δεν δημοσιεύτηκε τίποτα." },
    tr: { gc: "Kıbrıslı Rum hesapları", tc: "Kıbrıslı Türk hesapları", intl: "Uluslararası hesaplar",
      aggregators: "Toplayıcı / grafik sayfalar (daha düşük ağırlık)", latest: "Kapsanan son gün",
      archive: "Arşiv — bir gün seçin", gaps: "Kapsama ve erişim boşlukları",
      loading: "Son sosyal tarama yükleniyor…",
      none: "Bu gün bu toplum için öğe bulunamadı (hiçbir şey yayımlanmadığının kanıtı değildir).",
      original: "Gönderi bağlantısı",
      note: "Yalnızca herkese açık sayfa ve hesaplar. Her tarafın kendi terimleri — uluslararası alanda tanınmayan kurumlar için kullanılan ad ve unvanlar dahil — atfedilen iddialar olarak aktarılır; bunların aktarılması, kendi sesi tarafsız olan gözlemevi tarafından kabul veya tanıma anlamına gelmez. Facebook sayıları bir taban değerdir, sayım değildir; X, seçilmiş hesap listesi üzerinden oturum açılmış tarayıcıyla okunur; hikâyeler 24 saatte sona erer. “Bulunamadı”, hiçbir şey yayımlanmadığının kanıtı değildir." }
  };
  var state = { lang: "en", days: [], selected: null };
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = String(text).replace(/\*\*/g, ""); return n; }
  function card(item, lang, L) {
    var a = el("article", "mm-card sm-card");
    var badges = el("p", "sm-badges");
    badges.appendChild(el("span", "status sm-platform", item.platform || ""));
    if (item.tier === "aggregator") badges.appendChild(el("span", "status sm-agg", "Aggregator"));
    a.appendChild(badges);
    a.appendChild(el("h4", "", item.title));
    var meta = [item.account, item.time].filter(Boolean).join(" · ");
    if (meta) a.appendChild(el("p", "mm-meta", meta));
    a.appendChild(el("p", "", (item.summary && (item.summary[lang] || item.summary.en)) || ""));
    if (item.engagement) a.appendChild(el("p", "mm-tags", item.engagement));
    if (item.tags && item.tags.length) a.appendChild(el("p", "mm-tags", item.tags.join(" · ")));
    (item.urls || []).forEach(function (u, i) {
      var link = el("a", "mm-link", L.original + (item.urls.length > 1 ? " " + (i + 1) : ""));
      link.href = u; link.target = "_blank"; link.rel = "noopener"; a.appendChild(link);
    });
    return a;
  }
  function column(title, items, lang, L) {
    var col = el("div", "mm-col"); col.appendChild(el("h3", "", title));
    if (!items.length) col.appendChild(el("p", "mm-none", L.none));
    items.forEach(function (i) { col.appendChild(card(i, lang, L)); });
    return col;
  }
  function render() {
    var root = document.getElementById("sm-root"); if (!root) return;
    var L = labels[state.lang] || labels.en;
    root.innerHTML = "";
    if (!state.days.length) { root.appendChild(el("p", "", L.loading)); return; }
    var day = state.days.filter(function (d) { return d.date === state.selected; })[0] || state.days[0];
    var bar = el("div", "mm-bar");
    bar.appendChild(el("strong", "", (day.date === state.days[0].date ? L.latest + ": " : "") + (day.label || day.date)));
    var sel = document.createElement("select"); sel.setAttribute("aria-label", L.archive);
    state.days.forEach(function (d) { var o = el("option", "", d.label || d.date); o.value = d.date; if (d.date === day.date) o.selected = true; sel.appendChild(o); });
    sel.addEventListener("change", function () { state.selected = sel.value; render(); });
    var lab = el("label", "mm-archive", L.archive + " "); lab.appendChild(sel); bar.appendChild(lab);
    root.appendChild(bar);
    if (day.context) root.appendChild(el("p", "mm-context", day.context));
    var items = day.items || [];
    var grid = el("div", "mm-grid");
    grid.appendChild(column(L.gc, items.filter(function (i) { return i.community === "GC" && i.tier !== "aggregator"; }), state.lang, L));
    grid.appendChild(column(L.tc, items.filter(function (i) { return i.community === "TC" && i.tier !== "aggregator"; }), state.lang, L));
    root.appendChild(grid);
    var intl = items.filter(function (i) { return i.community === "INTL"; });
    if (intl.length) {
      var ig = el("div", "mm-grid");
      ig.appendChild(column(L.intl, intl, state.lang, L));
      root.appendChild(ig);
    }
    var agg = items.filter(function (i) { return i.tier === "aggregator"; });
    if (agg.length) {
      var ag = el("div", "mm-grid");
      ag.appendChild(column(L.aggregators, agg, state.lang, L));
      root.appendChild(ag);
    }
    if (day.coverageNote) {
      var det = el("details", "mm-gaps"); det.appendChild(el("summary", "", L.gaps));
      day.coverageNote.split(/\n\s*\n/).forEach(function (p) { det.appendChild(el("p", "", p.replace(/\s+/g, " ").trim())); });
      root.appendChild(det);
    }
    root.appendChild(el("p", "mm-note", L.note));
  }
  window.renderSocialMonitoring = function (lang) { state.lang = lang || state.lang; render(); };
  fetch("data/social-media-monitoring.json", { cache: "no-cache" })
    .then(function (r) { return r.json(); })
    .then(function (d) { state.days = (d.days || []).slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
      state.selected = state.days.length ? state.days[0].date : null; render(); })
    .catch(function () { var r = document.getElementById("sm-root"); if (r) r.textContent = ""; });
  render();
})();
