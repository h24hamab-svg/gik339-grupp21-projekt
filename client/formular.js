export const form = document.querySelector('#bilform');
const modell = document.querySelector('#modell');
const ar = document.querySelector('#arsmodell');
const farg = document.querySelector('#farg');
const avbryt = document.querySelector('#avbryt');
const rubrik = document.querySelector('#rubrik');
const spara = document.querySelector('#spara');

ar.max = new Date().getFullYear() + 1;
// Vi sparar id i koden medan vi redigerar en bil.
let valtId = null;

function visaFarg() {
  document.querySelector('#forhandsvisning').style.color = farg.value;
}

export function lasFormular() {
  const bil = {
    modell: modell.value.trim(),
    arsmodell: ar.valueAsNumber,
    farg: farg.value
  };
  if (valtId !== null) bil.id = valtId;
  return bil;
}

// Vi fyller i samma formulär med den valda bilens uppgifter.
export function andra(bil) {
  valtId = bil.id;
  modell.value = bil.modell;
  ar.value = bil.arsmodell;
  farg.value = bil.farg;
  visaFarg();
  rubrik.textContent = 'Ändra bil';
  spara.textContent = 'Spara ändringar';
  avbryt.hidden = false;
  modell.focus();
}

export function aterstall() {
  valtId = null;
  form.reset();
  visaFarg();
  rubrik.textContent = 'Lägg till bil';
  spara.textContent = 'Spara bil';
  avbryt.hidden = true;
}

farg.addEventListener('input', visaFarg);
avbryt.addEventListener('click', aterstall);
visaFarg();
