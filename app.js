/* CBTEST: logika aplikacji (bez zależności; działa z GitHub Pages i z pliku lokalnego) */
(function () {
  "use strict";

  // Pełne nazwy i skróty przedmiotów. Klucz = pierwszy argument CBT.dodaj(...) w plikach z folderu dane/.
  var PRZEDMIOTY = {
    Afekt:  { nazwa: "Zaburzenia afektywne", skrot: "AFEKT" },
    Diagn:  { nazwa: "Diagnoza psychologiczna", skrot: "DIAG" },
    Konc:   { nazwa: "Konceptualizacja przypadku", skrot: "KONC" },
    OCD:    { nazwa: "OCD i zaburzenia pokrewne", skrot: "OCD" },
    PTSD:   { nazwa: "PTSD i zaburzenia związane ze stresem", skrot: "PTSD" },
    Relaks: { nazwa: "Relaksacja i mindfulness", skrot: "RELAX" },
    Schizo: { nazwa: "Schizofrenia i psychozy", skrot: "PSYCH" },
    Seks:   { nazwa: "Zaburzenia seksualne", skrot: "SEKS" },
    Somat:  { nazwa: "Zaburzenia somatyczne i dysocjacyjne", skrot: "SOMAT" },
    Superw: { nazwa: "Superwizja i techniki ugruntowania", skrot: "SUPER" },
    ZabOdz: { nazwa: "Zaburzenia odżywiania", skrot: "ED" },
    Wstep:  { nazwa: "Wstęp do CBT", skrot: "WSTĘP" },
    TPozn:  { nazwa: "Techniki poznawcze", skrot: "POZN" },
    TBeh:   { nazwa: "Techniki behawioralne i eksperyment behawioralny", skrot: "BEHAW" },
    Grupa:  { nazwa: "Terapia grupowa", skrot: "GRUPA" },
    Lek:    { nazwa: "Lęk: GAD, panika, fobie proste i fobia społeczna", skrot: "LĘK" },
    Psychopat: { nazwa: "Psychopatologia", skrot: "PATO" },
    Dzieci: { nazwa: "CBT dzieci i młodzieży", skrot: "DZIECI" }
  };
  var KLUCZ_STAT = "cbt-statystyki-v1";
  var KLUCZ_USTAW = "cbt-ustawienia-v1";
  var LITERY = ["A", "B", "C", "D"];
  var malyRuch = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var bank = {}, poId = {}, stat = {}, seria = null, wybor = {};

  // ---------- pamięć ----------
  function wczytaj(k, dom) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : dom; } catch (e) { return dom; } }
  function zapisz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  // ---------- API dla plików z danymi ----------
  function dodaj(przedmiot, pytania) {
    if (!bank[przedmiot]) bank[przedmiot] = [];
    pytania.forEach(function (p) {
      if (!p || !p.id || !p.q || !p.a || p.a.length !== 4) { console.warn("Pominięto niepoprawne pytanie:", p); return; }
      if (poId[p.id]) { console.warn("Zduplikowane id pytania:", p.id); return; }
      p.przedmiot = przedmiot; bank[przedmiot].push(p); poId[p.id] = p;
    });
  }

  // ---------- pomocnicze ----------
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, attrs, tekst) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (tekst != null) e.textContent = tekst;
    return e;
  }
  function tasuj(t) { for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = t[i]; t[i] = t[j]; t[j] = x; } return t; }
  function proc(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function nazwa(k) { return (PRZEDMIOTY[k] && PRZEDMIOTY[k].nazwa) || k; }
  function skrot(k) { return (PRZEDMIOTY[k] && PRZEDMIOTY[k].skrot) || k.slice(0, 5).toUpperCase(); }
  function posortowane() { return Object.keys(bank).sort(function (a, b) { return nazwa(a).localeCompare(nazwa(b), "pl"); }); }
  function jestBledem(id) { var s = stat[id]; return !!(s && s.ostatnia === false); }
  function odmiana(n, f1, f2, f5) { var d = n % 10, s = n % 100; if (n === 1) return f1; if (d >= 2 && d <= 4 && (s < 12 || s > 14)) return f2; return f5; }
  // miernik w logo: wskazówka = % dobrych w serii, segmenty = postęp serii
  function ustawMiernik(odp, ok, wszystkie) {
    var m = $("miernik"); if (!m) return;
    var kat = odp ? -90 + 180 * ok / odp : 0;
    m.querySelector(".wskazowka").style.transform = "rotate(" + kat + "deg)";
    var zap = wszystkie ? Math.round(odp / wszystkie * 6) : 0;
    Array.prototype.forEach.call(m.querySelectorAll(".seg"), function (sg, i) { sg.classList.toggle("on", i < zap); });
  }
  function stanMiernika() {
    if (!seria) return ustawMiernik(0, 0, 0);
    var odp = 0, ok = 0;
    seria.pytania.forEach(function (x) { if (x.wybor !== null) { odp++; if (x.wybor === 0) ok++; } });
    ustawMiernik(odp, ok, seria.pytania.length);
  }
  function efektMiernika(dobrze) {
    var m = $("miernik"); if (!m) return;
    clearTimeout(efektMiernika.t);
    m.classList.remove("radosc", "smutek"); void m.getBoundingClientRect();
    m.classList.toggle("bez-ruchu", malyRuch);
    m.classList.add(dobrze ? "radosc" : "smutek");
    efektMiernika.t = setTimeout(function () { m.classList.remove("radosc", "smutek"); }, dobrze ? 1700 : 2100);
  }

  function pokaz(ekran) {
    $("gora").classList.toggle("na-starcie", ekran === "ekran-start");
    ["ekran-start", "ekran-pytanie", "ekran-podsumowanie"].forEach(function (id) {
      var e = $(id); var ma = id === ekran;
      if (ma && e.hidden) { e.hidden = false; e.style.animation = "none"; void e.offsetWidth; e.style.animation = ""; }
      else if (!ma) e.hidden = true;
    });
    window.scrollTo(0, 0);
  }
  var toastT;
  function toast(t) { var e = $("toast"); e.textContent = t; e.classList.add("widoczny"); clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove("widoczny"); }, 2800); }
  function potwierdz(tytul, tresc, etykietaOk, neutralny) {
    return new Promise(function (resolve) {
      var d = $("okno");
      $("okno-tytul").textContent = tytul; $("okno-tresc").textContent = tresc;
      var ok = $("okno-ok"); ok.textContent = etykietaOk || "OK"; ok.classList.toggle("neutralny", !!neutralny);
      if (typeof d.showModal !== "function") { resolve(window.confirm(tytul + "\n\n" + tresc)); return; }
      d.returnValue = "";
      d.addEventListener("close", function h() { d.removeEventListener("close", h); resolve(d.returnValue === "ok"); });
      d.showModal();
    });
  }

  // Waga w losowaniu: błędne wracają częściej, dobrze opanowane rzadziej.
  function waga(id) {
    var s = stat[id];
    if (!s || !s.n) return 1.5;
    if (s.ostatnia === false) return 4;
    var w = 1 / (1 + s.seria);
    if (s.ok < s.n) w += 0.5;
    return Math.max(w, 0.15);
  }
  // Dobór do serii (twarda kolejność grup): 1) ostatnio błędne, 2) jeszcze niewidziane,
  // 3) opanowane — dopiero gdy dwóch pierwszych grup zabraknie; wśród opanowanych
  // najpierw te słabiej utrwalone (waga). W obrębie grup 1 i 2 kolejność losowa.
  function grupa(id) { var s = stat[id]; if (!s || !s.n) return 1; return s.ostatnia === false ? 0 : 2; }
  function losujWazone(pula, ile) {
    var wybrane = pula.map(function (p) {
      var g = grupa(p.id);
      return { p: p, g: g, k: g === 2 ? Math.pow(Math.random(), 1 / waga(p.id)) : Math.random() };
    }).sort(function (a, b) { return a.g - b.g || b.k - a.k; }).slice(0, ile).map(function (x) { return x.p; });
    return tasuj(wybrane); // kolejność wyświetlania wymieszana, żeby błędne nie szły zawsze na początku
  }

  // ---------- ekran startowy ----------
  function wybrane() { return posortowane().filter(function (k) { return wybor[k]; }); }

  function rysujKafelki() {
    var box = $("lista-przedmiotow"); box.innerHTML = "";
    posortowane().forEach(function (k) {
      var bl = bank[k].filter(function (p) { return jestBledem(p.id); }).length;
      var b = el("button", { type: "button", "class": "kafelek", "aria-pressed": wybor[k] ? "true" : "false", "data-k": k });
      b.appendChild(el("span", { "class": "skrot", "aria-hidden": "true" }, skrot(k)));
      var o = el("span", { "class": "opis" });
      o.appendChild(el("span", { "class": "nazwa" }, nazwa(k)));
      o.appendChild(el("span", { "class": "meta" }, bank[k].length + " pytań" + (bl ? " · " + bl + " do powtórki" : "")));
      b.appendChild(o);
      b.appendChild(el("span", { "class": "znak", "aria-hidden": "true" }, "✓"));
      b.addEventListener("click", function () { wybor[k] = !wybor[k]; b.setAttribute("aria-pressed", wybor[k] ? "true" : "false"); poZmianieWyboru(); });
      box.appendChild(b);
    });
    poZmianieWyboru();
  }
  function poZmianieWyboru() {
    var n = wybrane().length, w = Object.keys(bank).length;
    $("licznik-wybranych").textContent = "wybrano " + n + " z " + w;
    $("komunikat").textContent = "";
    odswiezInfoBledy();
    odswiezWszystkie();
  }
  function odswiezWszystkie() {
    var w = wybrane(), t = document.querySelector("#tryb input:checked"), n = 0;
    w.forEach(function (k) { n += t && t.value === "bledy" ? bank[k].filter(function (p) { return jestBledem(p.id); }).length : bank[k].length; });
    $("dl-wszystkie").textContent = w.length ? "Wszystkie (" + n + ")" : "Wszystkie";
  }
  function ustawWszystkie(v) {
    Object.keys(bank).forEach(function (k) { wybor[k] = v; });
    document.querySelectorAll(".kafelek").forEach(function (b) { b.setAttribute("aria-pressed", v ? "true" : "false"); });
    poZmianieWyboru();
  }

  function rysujStart() {
    ustawMiernik(0, 0, 0);
    var ust = wczytaj(KLUCZ_USTAW, {});
    wybor = {};
    (ust.przedmioty || []).forEach(function (k) { if (bank[k]) wybor[k] = true; });
    rysujKafelki();
    if (ust.dlugosc !== undefined) { var r = document.querySelector('#dlugosc input[value="' + ust.dlugosc + '"]'); if (r) r.checked = true; }
    if (ust.tryb) { var t = document.querySelector('#tryb input[value="' + ust.tryb + '"]'); if (t) t.checked = true; }
    odswiezWszystkie();
    rysujPostep();
    pokaz("ekran-start");
  }

  function odswiezInfoBledy() {
    var w = wybrane(), n = 0;
    (w.length ? w : Object.keys(bank)).forEach(function (k) { n += bank[k].filter(function (p) { return jestBledem(p.id); }).length; });
    $("info-bledy").textContent = n
      ? "Do powtórki" + (w.length ? " w wybranych przedmiotach" : "") + ": " + n + " " + odmiana(n, "pytanie", "pytania", "pytań") + "."
      : "Na razie brak zapisanych błędów.";
  }

  function rysujPostep() {
    var box = $("tabela-postepu"); box.innerHTML = "";
    var rN = 0, rOk = 0, rW = 0, rWsz = 0;
    function wiersz(etyk, wid, wsz, n, ok, razem) {
      var d = el("div", { "class": "wiersz-postepu" + (razem ? " razem" : "") });
      d.appendChild(el("span", null, etyk));
      d.appendChild(el("span", { "class": "wartosc" }, wid + "/" + wsz + " · " + (n ? proc(ok, n) + "% trafień" : "–")));
      var p = el("div", { "class": "mini-pasek" }), i = el("i"); i.style.width = proc(wid, wsz) + "%";
      p.appendChild(i); d.appendChild(p); box.appendChild(d);
    }
    posortowane().forEach(function (k) {
      var wid = 0, n = 0, ok = 0;
      bank[k].forEach(function (p) { var s = stat[p.id]; if (s && s.n) { wid++; n += s.n; ok += s.ok; } });
      rN += n; rOk += ok; rW += wid; rWsz += bank[k].length;
      wiersz(nazwa(k), wid, bank[k].length, n, ok);
    });
    wiersz("Razem", rW, rWsz, rN, rOk, true);
  }

  function startSerii(pulaWymuszona) {
    var dl = parseInt(document.querySelector("#dlugosc input:checked").value, 10);
    var tryb = document.querySelector("#tryb input:checked").value;
    var pula;
    if (pulaWymuszona) pula = pulaWymuszona.slice();
    else {
      var w = wybrane();
      if (!w.length) { $("komunikat").textContent = "Wybierz co najmniej jeden przedmiot."; $("lista-przedmiotow").scrollIntoView({ behavior: malyRuch ? "auto" : "smooth", block: "center" }); return; }
      zapisz(KLUCZ_USTAW, { przedmioty: w, dlugosc: dl, tryb: tryb });
      pula = [];
      w.forEach(function (k) { pula = pula.concat(bank[k]); });
      if (tryb === "bledy") {
        pula = pula.filter(function (p) { return jestBledem(p.id); });
        if (!pula.length) { $("komunikat").textContent = "Brak błędów do powtórki w wybranych przedmiotach. Wybierz tryb „Wszystkie pytania”."; return; }
      }
    }
    var pytania = pulaWymuszona ? tasuj(pula) : losujWazone(pula, dl || pula.length);
    seria = { pytania: pytania.map(function (p) { return { p: p, kolejnosc: tasuj([0, 1, 2, 3]), wybor: null }; }), i: 0 };
    pokaz("ekran-pytanie");
    stanMiernika();
    pokazPytanie(false);
  }

  // ---------- ekran pytania ----------
  function pokazPytanie(zAnimacja) {
    var karta = $("karta-pytania");
    function rysuj() {
      var s = seria, poz = s.pytania[s.i], p = poz.p;
      $("licznik").textContent = (s.i + 1) + " / " + s.pytania.length;
      $("etykieta-przedmiotu").textContent = nazwa(p.przedmiot);
      $("postep-wypelnienie").style.width = proc(s.i, s.pytania.length) + "%";
      $("tresc-pytania").textContent = p.q;
      var ol = $("odpowiedzi"); ol.innerHTML = ""; ol.className = "odpowiedzi";
      poz.kolejnosc.forEach(function (idx, nr) {
        var li = el("li"), b = el("button", { type: "button", "data-idx": idx, "aria-label": LITERY[nr] + ". " + p.a[idx] });
        b.appendChild(el("span", { "class": "nr", "aria-hidden": "true" }, LITERY[nr]));
        b.appendChild(el("span", null, p.a[idx]));
        b.addEventListener("click", function () { odpowiedz(idx); });
        li.appendChild(b); ol.appendChild(li);
      });
      $("informacja").hidden = true; $("dalej").hidden = true;
      karta.classList.remove("wyjscie");
      if (zAnimacja && !malyRuch) { karta.classList.remove("wejscie"); void karta.offsetWidth; karta.classList.add("wejscie"); }
      window.scrollTo(0, 0);
      var pierwszy = ol.querySelector("button"); if (pierwszy) pierwszy.focus({ preventScroll: true });
    }
    if (zAnimacja && !malyRuch) { karta.classList.remove("wejscie"); karta.classList.add("wyjscie"); setTimeout(rysuj, 170); }
    else rysuj();
  }

  function odpowiedz(idx) {
    var poz = seria.pytania[seria.i];
    if (poz.wybor !== null) return;
    poz.wybor = idx;
    var ok = idx === 0, p = poz.p;
    var s = stat[p.id] || { n: 0, ok: 0, seria: 0, ostatnia: null };
    s.n++; if (ok) { s.ok++; s.seria++; } else s.seria = 0;
    s.ostatnia = ok; s.t = Date.now();
    stat[p.id] = s; zapisz(KLUCZ_STAT, stat);

    var ol = $("odpowiedzi"); ol.classList.add("po");
    Array.prototype.forEach.call(ol.querySelectorAll("button"), function (b) {
      var i = parseInt(b.getAttribute("data-idx"), 10);
      b.disabled = true;
      if (i === 0) b.classList.add("poprawna"); else if (i === idx) b.classList.add("bledna");
    });
    $("postep-wypelnienie").style.width = proc(seria.i + 1, seria.pytania.length) + "%";
    stanMiernika(); efektMiernika(ok);

    var inf = $("informacja");
    inf.className = "informacja " + (ok ? "ok" : "zle");
    $("werdykt").textContent = ok ? "✓ Dobrze" : "✗ Niestety nie. Poprawna: " + p.a[0];
    $("wyjasnienie").textContent = p.e || "";
    var zr = $("zrodlo"); zr.innerHTML = "";
    if (/^https?:\/\//.test(p.src)) {
      zr.appendChild(el("a", { href: p.src, target: "_blank", rel: "noopener" }, p.src.replace(/^https?:\/\/(www\.)?/, "").split("/")[0] + " ↗"));
    } else zr.textContent = p.src || "–";
    inf.hidden = false;
    var d = $("dalej");
    d.firstChild.textContent = seria.i + 1 < seria.pytania.length ? "Dalej " : "Zobacz podsumowanie ";
    d.hidden = false;
    setTimeout(function () {
      d.focus({ preventScroll: true });
      var r = d.getBoundingClientRect();
      if (r.bottom > window.innerHeight) d.scrollIntoView({ behavior: malyRuch ? "auto" : "smooth", block: "end" });
    }, 60);
  }

  function dalej() {
    if (seria.i + 1 < seria.pytania.length) { seria.i++; pokazPytanie(true); }
    else podsumowanie();
  }

  // ---------- podsumowanie ----------
  function liczDo(e, cel) {
    if (malyRuch) { e.textContent = cel + "%"; return; }
    var t0 = null, czas = 900;
    function krok(t) { if (!t0) t0 = t; var x = Math.min(1, (t - t0) / czas); e.textContent = Math.round(cel * (1 - Math.pow(1 - x, 3))) + "%"; if (x < 1) requestAnimationFrame(krok); }
    e.textContent = "0%"; requestAnimationFrame(krok);
  }

  function podsumowanie() {
    var odp = seria.pytania.filter(function (x) { return x.wybor !== null; });
    var ok = odp.filter(function (x) { return x.wybor === 0; }).length;
    pokaz("ekran-podsumowanie");
    if (odp.length) { liczDo($("wynik-proc"), proc(ok, odp.length)); $("wynik-laczny").textContent = ok + " z " + odp.length + " odpowiedzi poprawnie"; }
    else { $("wynik-proc").textContent = "–"; $("wynik-laczny").textContent = "Seria zakończona bez odpowiedzi."; }

    var per = {};
    odp.forEach(function (x) { var k = x.p.przedmiot; per[k] = per[k] || { n: 0, ok: 0 }; per[k].n++; if (x.wybor === 0) per[k].ok++; });
    var box = $("paski-przedmiotow"); box.innerHTML = "";
    var wpisy = Object.keys(per).sort(function (a, b) { return nazwa(a).localeCompare(nazwa(b), "pl"); });
    wpisy.forEach(function (k) {
      var pr = proc(per[k].ok, per[k].n);
      var d = el("div", { "class": "pasek-przedm" + (pr < 50 ? " slaby" : pr < 75 ? " sredni" : "") });
      var g = el("div", { "class": "gora-paska" });
      g.appendChild(el("span", null, nazwa(k))); g.appendChild(el("span", null, per[k].ok + "/" + per[k].n + " · " + pr + "%"));
      var tor = el("div", { "class": "tor" }), i = el("i");
      tor.appendChild(i); d.appendChild(g); d.appendChild(tor); box.appendChild(d);
      requestAnimationFrame(function () { requestAnimationFrame(function () { i.style.width = pr + "%"; }); });
    });
    box.hidden = !wpisy.length;

    var bledne = odp.filter(function (x) { return x.wybor !== 0; });
    var lb = $("lista-bledow"); lb.innerHTML = "";
    if (bledne.length) {
      var k = el("div", { "class": "karta" });
      k.appendChild(el("h3", null, "Do powtórki"));
      var ol = el("ol", { "class": "bledy-lista" });
      bledne.forEach(function (x) { var li = el("li", null, x.p.q); li.appendChild(el("span", { "class": "popr" }, "✓ " + x.p.a[0])); ol.appendChild(li); });
      k.appendChild(ol); lb.appendChild(k);
    }
    seria.bledne = bledne.map(function (x) { return x.p; });
    $("powtorz-bledy").hidden = !bledne.length;
  }

  // ---------- eksport / import / czyszczenie ----------
  function eksport() {
    var dane = { aplikacja: "CBTEST", wersja: 1, data: new Date().toISOString(), statystyki: stat, ustawienia: wczytaj(KLUCZ_USTAW, {}) };
    var blob = new Blob([JSON.stringify(dane, null, 1)], { type: "application/json" });
    var a = el("a", { href: URL.createObjectURL(blob), download: "cbtest-postep-" + new Date().toISOString().slice(0, 10) + ".json" });
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast("Zapisano plik z postępem.");
  }
  function importuj(plik) {
    var r = new FileReader();
    r.onload = function () {
      var d;
      try { d = JSON.parse(r.result); } catch (e) { toast("To nie jest poprawny plik postępu."); return; }
      if (!d || d.aplikacja !== "CBTEST" || !d.statystyki || typeof d.statystyki !== "object") { toast("Ten plik nie pochodzi z CBTEST."); return; }
      var n = Object.keys(d.statystyki).filter(function (id) { return poId[id]; }).length;
      potwierdz("Wczytać postęp z pliku?", "Plik zawiera historię " + n + " " + odmiana(n, "pytania", "pytań", "pytań") + ". Obecny postęp w tej przeglądarce zostanie zastąpiony.", "Wczytaj", true)
        .then(function (tak) {
          if (!tak) return;
          stat = d.statystyki; zapisz(KLUCZ_STAT, stat);
          if (d.ustawienia) zapisz(KLUCZ_USTAW, d.ustawienia);
          rysujStart(); toast("Wczytano postęp.");
        });
    };
    r.readAsText(plik);
  }
  function wyczysc() {
    potwierdz("Wyczyścić wyniki?", "Usunie to całą historię odpowiedzi i listę błędów z tej przeglądarki. Jeśli chcesz zachować kopię, najpierw wyeksportuj postęp do pliku.", "Wyczyść")
      .then(function (tak) { if (!tak) return; stat = {}; zapisz(KLUCZ_STAT, stat); rysujStart(); toast("Wyniki wyczyszczone."); });
  }

  // ---------- motyw ----------
  function przelaczMotyw() {
    var root = document.documentElement;
    var teraz = root.getAttribute("data-motyw") || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "ciemny" : "jasny");
    var nowy = teraz === "ciemny" ? "jasny" : "ciemny";
    root.setAttribute("data-motyw", nowy);
    try { localStorage.setItem("cbt-motyw", nowy); } catch (e) {}
  }

  // ---------- start ----------
  function start() {
    stat = wczytaj(KLUCZ_STAT, {});
    $("zaznacz-wszystkie").addEventListener("click", function () { ustawWszystkie(true); });
    $("odznacz-wszystkie").addEventListener("click", function () { ustawWszystkie(false); });
    $("tryb").addEventListener("change", function () { $("komunikat").textContent = ""; odswiezWszystkie(); });
    $("start").addEventListener("click", function () { startSerii(null); });
    $("dalej").addEventListener("click", dalej);
    $("zakoncz").addEventListener("click", podsumowanie);
    $("nowa-seria").addEventListener("click", rysujStart);
    $("powtorz-bledy").addEventListener("click", function () { if (seria && seria.bledne.length) startSerii(seria.bledne); });
    $("logo").addEventListener("click", function (e) { e.preventDefault(); rysujStart(); });
    $("przelacz-motyw").addEventListener("click", przelaczMotyw);
    $("eksport").addEventListener("click", eksport);
    $("import").addEventListener("click", function () { $("plik-importu").click(); });
    $("plik-importu").addEventListener("change", function (e) { var f = e.target.files[0]; if (f) importuj(f); e.target.value = ""; });
    $("reset").addEventListener("click", wyczysc);
    document.addEventListener("keydown", function (e) {
      if ($("ekran-pytanie").hidden || e.altKey || e.ctrlKey || e.metaKey || $("okno").open) return;
      var poz = seria && seria.pytania[seria.i]; if (!poz) return;
      var k = e.key.toUpperCase(), nr = "1234".indexOf(k); if (nr < 0) nr = LITERY.indexOf(k);
      if (poz.wybor === null && nr >= 0) odpowiedz(poz.kolejnosc[nr]);
      else if (poz.wybor !== null && e.key === "Enter" && document.activeElement !== $("dalej")) { e.preventDefault(); dalej(); }
    });
    rysujStart();
  }

  window.CBT = { dodaj: dodaj, start: start, _bank: bank };
})();
