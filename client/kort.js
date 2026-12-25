// Vi skapar ett kort för varje bil som vi hämtar från servern.
export function visaBilar(bilar, andra, taBort) {
  const lista = document.querySelector('#lista');
  const mall = document.querySelector('#bilkort');
  lista.replaceChildren();
  document.querySelector('#antal').textContent = bilar.length;
  document.querySelector('#tomt').hidden = bilar.length > 0;

  for (const bil of bilar) {
    const kort = mall.content.cloneNode(true);
    kort.querySelector('h3').textContent = bil.modell;
    kort.querySelector('p').textContent = 'Årsmodell ' + bil.arsmodell;

    // Vi använder färgen från databasen för att visa bilens lack.
    kort.querySelector('svg').style.color = bil.farg;

    const redigera = kort.querySelector('.andra');
    const radera = kort.querySelector('.radera');
    redigera.setAttribute('aria-label', 'Ändra ' + bil.modell);
    radera.setAttribute('aria-label', 'Ta bort ' + bil.modell);
    redigera.addEventListener('click', () => andra(bil));
    radera.addEventListener('click', () => taBort(bil));
    lista.append(kort);
  }
}
