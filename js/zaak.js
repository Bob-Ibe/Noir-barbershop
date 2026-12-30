// Alle gegevens van de zaak op één plek. Diensten, prijzen, duur en openingstijden zijn voorbeelden voor de demo: vervangen door de echte.
window.ZAAK_FILM = /[?&]film=1/.test(location.search);
(function () { const m = /[?&]nu=([^&]+)/.exec(location.search); if (m) window.ZAAK_NU = decodeURIComponent(m[1]); })(); // vaste datum voor opnames
window.ZAAK_KLOK = window.ZAAK_FILM ? { t: 0 } : null; // opname: de tijd komt van buiten
if (window.ZAAK_FILM) window.BVG = window.BVX = 1; // teken voor het opnamescript dat de pagina klaar is
window.ZAAK = {
  id: 'noir', naam: 'Noir Barbershop', kort: 'Noir',
  adres: 'Poststraat 16, 6461 AX Kerkrade', wa: '31620335105', waTekst: 'Hoi Noir, ik wil graag een afspraak maken.',
  // 0 = zondag. Uren als [open, dicht], halve uren als ,5
  open: { 0: null, 1: null, 2: [8.5, 18], 3: [8.5, 18], 4: [8.5, 18.5], 5: [8.5, 18], 6: [8.5, 18] },
  diensten: [
    { id: 'knippen', naam: 'Knippen', min: 30, prijs: 25, tekst: 'Wassen, knippen, stylen.' },
    { id: 'fade', naam: 'Skin fade', min: 45, prijs: 28, tekst: 'Strakke overgang, tot op de huid.' },
    { id: 'combi', naam: 'Knippen en baard', min: 60, prijs: 38, tekst: 'Haar en baard in één keer op lijn.' },
    { id: 'baard', naam: 'Baard trimmen', min: 30, prijs: 15, tekst: 'Vorm, lengte en strakke contouren.' },
    { id: 'shave', naam: 'Hot towel shave', min: 30, prijs: 25, tekst: 'Warme doek, open mes, gladde huid.' },
    { id: 'kids', naam: 'Kids tot en met 12', min: 30, prijs: 18, tekst: 'Zelfde stoel, zelfde aandacht.' }
  ],
  // meer barbers: regel erbij en de site vraagt vanzelf "Bij wie?"
  barbers: [
    { id: 'ilker', naam: 'Ilker', rol: 'Eigenaar' }
  ],
  dicht: ['2026-12-25', '2026-12-26', '2027-01-01'], // feestdagen en vrije dagen
  qr: {
    model: 'paal',
    kleuren: { donker: '#0b0b0b', licht: '#f4f4f2', rand: '#cfcfcb', metaal: '#8f8f8f', metaal2: '#bdbdbd', streep1: '#f4f4f2', streep2: '#0b0b0b', streep3: '#7a7a7a', bol: '#e9e9e6' },
    matrix: ['1111111001000000111111111100101111111','1000001011011011110010000111001000001','1011101001110010001011000011001011101','1011101011010110011000001110001011101','1011101000101100101111111101101011101','1000001010100111100011000001101000001','1111111010101010101010101010101111111','0000000000001001000011011011100000000','1111101111101101011000111100110101010','1111000101000100100111110000010001110','0010011000011111111000100011001011101','1100100000010001101001101011101001010','0111011111010000011010111101101111101','1010100010101100100100010010110000110','0011001110100111001001001101001010111','0111000011101101001101101001010101001','0011011011101011110010100100101111101','1110110111000000001100011010110000110','0101011010011001001011101001101100111','0011100001010010000011011001110000001','0101001010110001110000000011001110111','1110100001001110001101011100110000010','0001101111000111110011100111011110111','1110110111001101101111100001111000001','1000001110101011010000001111101111111','1110100001000000000111111100110001010','1010101011111001111010000111101110011','1010100101010010000001011010111111001','1010111010010000010000001110111111100','0000000011101110100111100100100010100','1111111010100111101011001000101011111','1000001000001101001001011011100010011','1011101010101011010000100111111111100','1011101011000000100111011010001010111','1011101011111001111000100100010000011','1000001011010011001101100000101100001','1111111010010001010010101101001101111']
  }
};
