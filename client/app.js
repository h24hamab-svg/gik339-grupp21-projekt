import { form, lasFormular, andra, aterstall } from './formular.js';
import { visaBilar } from './kort.js';

const ruta = document.querySelector('#meddelande');

function meddela(text, fel = false) {
  ruta.textContent = text;
  ruta.className = fel ? 'alert alert-danger' : 'alert alert-success';
  ruta.hidden = false;
  ruta.scrollIntoView({ block: 'nearest' });
}

async function anrop(url, metod, data) {
  const svar = await fetch(url, {
    method: metod,
    headers: data ? { 'Content-Type': 'application/json' } : {},
    body: JSON.stringify(data)
  }).catch(() => { throw new Error('Kan inte nå servern. Kontrollera att den är igång.'); });

  if (svar.status === 204) return;
  const resultat = await svar.json();
  if (!svar.ok) {
    // Vi sparar statuskoden så att vi kan skilja på olika fel.
    const fel = new Error(resultat.meddelande || 'Något gick fel.');
    fel.status = svar.status;
    throw fel;
  }
  return resultat;
}

async function hamtaBilar() {
  const bilar = await anrop('/bilar', 'GET');
  visaBilar(bilar, bil => {
    ruta.hidden = true;
    andra(bil);
  }, taBort);
}

// Vi låser sidan en kort stund så att vi inte sparar samma ändring två gånger.
async function uppdatera(url, metod, data, text, rensa) {
  document.querySelector('main').inert = true;
  try {
    await anrop(url, metod, data);
    if (rensa) aterstall();
    try {
      // Vi hämtar listan på nytt utan att ladda om sidan.
      await hamtaBilar();
      meddela(text);
    } catch {
      meddela(text + ' Listan kunde inte hämtas igen. Kontrollera servern.', true);
    }
  } catch (fel) {
    meddela(fel.message, true);
  } finally {
    document.querySelector('main').inert = false;
  }
}

// Vi använder samma formulär och samma lyssnare för att skapa och ändra en bil.
form.addEventListener('submit', event => {
  event.preventDefault();
  const bil = lasFormular();
  if (bil.id) {
    uppdatera('/bilar', 'PUT', bil, 'Ändringarna har sparats.', true);
  } else {
    uppdatera('/bilar', 'POST', bil, 'Bilen har lagts till.', true);
  }
});

function taBort(bil) {
  if (!window.confirm('Ta bort ' + bil.modell + ' från registret?')) return;
  const redigeras = lasFormular().id === bil.id;
  uppdatera('/bilar/' + bil.id, 'DELETE', undefined, 'Bilen har tagits bort.', redigeras);
}

hamtaBilar().catch(fel => meddela(fel.message, true));
