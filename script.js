// 1. Pobierz cennik z pliku JSON i zbuduj z niego karty
fetch('cennik.json')
  .then((odpowiedz) => odpowiedz.json())          // tekst z pliku -> dane JS
  .then((dane) => {
    const kontener = document.querySelector('#cennik');
    dane.plany.forEach((plan) => kontener.appendChild(zbudujKarte(plan)));
  })
  .catch((blad) => console.error('Nie udało się wczytać cennika:', blad));

// Pomocnik: tworzy element z klasą i tekstem (textContent = bezpiecznie)
function element(tag, klasa, tekst) {
  const el = document.createElement(tag);
  if (klasa) el.className = klasa;
  if (tekst !== undefined) el.textContent = tekst;
  return el;
}

// 2. Jedna karta planu, zbudowana z jednego obiektu z JSON-a
function zbudujKarte(plan) {
  const karta = element('article', plan.popularny ? 'card popular' : 'card');
  if (plan.popularny) karta.appendChild(element('span', 'badge', 'Najczęściej wybierany'));

  karta.appendChild(element('h2', '', plan.nazwa));
  karta.appendChild(element('p', 'desc', plan.opis));

  // Cena + tekst pod ceną
  const cena = element('div', 'price');
  const kwota = element('span', 'amount', plan.cenaMiesiac + ' zł');
  cena.append(kwota, element('span', 'period', '/ miesiąc'));

  const rozliczenie = element('div', 'billing');
  if (plan.cenaMiesiac === 0) {
    rozliczenie.textContent = 'Na zawsze bez opłat';
  } else {
    // data-monthly / data-yearly czyta przełącznik "Miesięcznie / Rocznie" w index.html
    kwota.dataset.monthly = plan.cenaMiesiac;
    kwota.dataset.yearly = plan.cenaRok;
    rozliczenie.dataset.monthly = 'Płatność co miesiąc';
    rozliczenie.dataset.yearly = plan.cenaRok * 12 + ' zł za rok, płatne z góry';
    rozliczenie.textContent = rozliczenie.dataset.monthly;
  }
  karta.append(cena, rozliczenie);

  // Przycisk – mail z tematem "Plan <nazwa>"
  const przycisk = element('a', 'cta', plan.przycisk);
  przycisk.href = 'mailto:kontakt@dobryplan.pl?subject=' + encodeURIComponent('Plan ' + plan.nazwa);
  karta.appendChild(przycisk);

  // Lista funkcji – druga pętla, bo "funkcje" to tablica w środku planu
  karta.appendChild(element('p', 'includes', plan.naglowekFunkcji));
  const lista = element('ul');
  plan.funkcje.forEach((funkcja) => lista.appendChild(element('li', '', funkcja)));
  karta.appendChild(lista);

  return karta;
}
