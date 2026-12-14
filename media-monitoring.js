// Daily Bicommunal Media Monitoring — renders data/media-monitoring.json
(function () {
  var labels = {
    en: { gc: "Greek Cypriot press", tc: "Turkish Cypriot press", latest: "Latest covered day",
      archive: "Archive — choose a day", source: "Source", gaps: "Coverage and access gaps",
      loading: "Loading the latest scan…", none: "No items surfaced for this community on this day (not proof that none were published).",
      original: "Original / source link", note: "Summaries in English, Greek and Turkish. Each side's own terms — including names and titles used for institutions that are not internationally recognised — are reported as attributed claims; reproducing them does not imply acceptance or recognition by the observatory, whose own voice is neutral. “None surfaced” is not proof that nothing was published." },
    el: { gc: "Ελληνοκυπριακός Τύπος", tc: "Τουρκοκυπριακός Τύπος", latest: "Τελευταία ημέρα κάλυψης",
      archive: "Αρχείο — επιλέξτε ημέρα", source: "Πηγή", gaps: "Κενά κάλυψης και πρόσβασης",
      loading: "Φόρτωση της τελευταίας σάρωσης…", none: "Δεν εντοπίστηκαν δημοσιεύματα για αυτή την κοινότητα αυτή την ημέρα (δεν αποδεικνύει ότι δεν δημοσιεύτηκαν).",
      original: "Σύνδεσμος πηγής", note: "Περιλήψεις στα αγγλικά, ελληνικά και τουρκικά. Οι όροι κάθε πλευράς — συμπεριλαμβανομένων ονομάτων και τίτλων που χρησιμοποιούνται για θεσμούς που δεν αναγνωρίζονται διεθνώς — αναφέρονται ως αποδιδόμενοι ισχυρισμοί· η αναπαραγωγή τους δεν συνεπάγεται αποδοχή ή αναγνώριση από το παρατηρητήριο, του οποίου η φωνή είναι ουδέτερη. Το «δεν εντοπίστηκαν» δεν αποδεικνύει ότι δεν δημοσιεύτηκε τίποτα." },
    tr: { gc: "Kıbrıslı Rum basını", tc: "Kıbrıslı Türk basını", latest: "Kapsanan son gün",
      archive: "Arşiv — bir gün seçin", source: "Kaynak", gaps: "Kapsama ve erişim boşlukları",
      loading: "Son tarama yükleniyor…", none: "Bu gün bu toplum için öğe bulunamadı (hiçbir şey yayımlanmadığının kanıtı değildir).",
      original: "Kaynak bağlantısı", note: "İngilizce, Yunanca ve Türkçe özetler. Her tarafın kendi terimleri — uluslararası alanda tanınmayan kurumlar için kullanılan ad ve unvanlar dahil — atfedilen iddialar olarak aktarılır; bunların aktarılması, kendi sesi tarafsız olan gözlemevi tarafından kabul veya tanıma anlamına gelmez. “Bulunamadı”, hiçbir şey yayımlanmadığının kanıtı değildir." }
  };
  var state = { lang: "en", days: [], selected: null };
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = String(text).replace(/\*\*/g, ""); return n; }
  function card(item, lang, L) {
    var a = el("article", "mm-card");
    a.appendChild(el("span", "status", item.category || ""));
    a.appendChild(el("h4", "", item.title));
    if (item.headline) a.appendChild(el("p", "mm-headline", item.headline));
    var meta = [item.source, item.actor, item.date].filter(Boolean).join(" · ");
    if (meta) a.appendChild(el("p", "mm-meta", meta));
    a.appendChild(el("p", "", (item.summary && (item.summary[lang] || item.summary.en)) || ""));
    if (item.tags && item.tags.length) a.appendChild(el("p", "mm-tags", item.tags.join(" · ")));
    (item.urls || []).forEach(function (u, i) {
      var link = el("a", "mm-link", L.original + (item.urls.length > 1 ? " " + (i + 1) : ""));
      link.href = u; link.target = "_blank"; link.rel = "noopener"; a.appendChild(link);
    });
    return a;
  }
  function render() {
    var root = document.getElementById("mm-root"); if (!root) return;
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
    var grid = el("div", "mm-grid");
    [["GC", L.gc], ["TC", L.tc]].forEach(function (pair) {
      var col = el("div", "mm-col"); col.appendChild(el("h3", "", pair[1]));
      var items = (day.items || []).filter(function (i) { return i.community === pair[0]; });
      if (!items.length) col.appendChild(el("p", "mm-none", L.none));
      items.forEach(function (i) { col.appendChild(card(i, state.lang, L)); });
      grid.appendChild(col);
    });
    root.appendChild(grid);
    if (day.coverageNote) {
      var det = el("details", "mm-gaps"); det.appendChild(el("summary", "", L.gaps));
      day.coverageNote.split(/\n\s*\n/).forEach(function (p) { det.appendChild(el("p", "", p.replace(/\s+/g, " ").trim())); });
      root.appendChild(det);
    }
    root.appendChild(el("p", "mm-note", L.note));
  }
  window.renderMediaMonitoring = function (lang) { state.lang = lang || state.lang; render(); };
  fetch("data/media-monitoring.json", { cache: "no-cache" })
    .then(function (r) { return r.json(); })
    .then(function (d) { state.days = (d.days || []).slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
      state.selected = state.days.length ? state.days[0].date : null; render(); })
    .catch(function () { var r = document.getElementById("mm-root"); if (r) r.textContent = ""; });
  render();
})();
