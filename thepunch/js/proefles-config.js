/* The Punch Boxing: instellingen van de proeflesplanner (js/proefles.js).
   Lestijden wijzigen: pas de slots per les aan, [dag (0 = zondag, 1 = maandag ...), van, tot].
   Een dag waarop de zaal dicht is: zet de datum (jjjj-mm-dd) in 'gesloten'.
   demo: true toont de regel "Voorbeeld" onder de planner. Zet op false zodra de achterkant is aangesloten. */
window.PROEFLES = {
  sleutel: 'punch-proefles',
  demo: true,
  club: {
    naam: 'The Punch Boxing',
    adres: 'Ringbaan-Noord 105C, 5046 AA Tilburg',
    tel: '06 164 394 27',
    mail: 'haroldverhoekx@home.nl'
  },
  iconen: { sluit: 'i-sluit' },
  /* 'voor' verwijst naar het antwoord op "Hoe oud ben je?": 16 = 16 jaar of ouder, 12 = 12 tot en met 15 */
  groepVeld: 'leeftijd',
  lessen: [
    { id: 'elite', naam: 'Elite boksen 16+', voor: ['16'], prijs: '€44,95', slots: [[2, '19.30', '20.45'], [3, '19.45', '21.00'], [4, '20.00', '21.15']] },
    { id: 'jeugd', naam: 'Jeugdboksen 12+', voor: ['12', '16'], prijs: '€39,95', slots: [[1, '18.30', '19.30'], [3, '18.30', '19.30']] },
    { id: 'boxercise', naam: 'Boxercise, alleen vrouwen', voor: ['16'], prijs: '€39,95', slots: [[1, '19.45', '20.45'], [4, '18.45', '19.45']] }
  ],
  standaardLes: function (a) { return a.leeftijd === '12' ? 'jeugd' : 'elite'; },
  gesloten: [],
  wie: function (a) { return 'Voor ' + a.naam + ', ' + String(a.ervaring || '').toLowerCase(); },
  tekst: {
    geenNaam: 'Vul je voornaam in, dan weet Harold wie er komt.',
    geenAkkoord: 'Vink aan dat je fit genoeg bent om te sporten.',
    geweest: 'Eén gratis proefles per persoon. Verder boksen? Bekijk de tarieven of bel Harold.',
    agenda: 'Neem sportkleding en binnensportschoenen mee. Sieraden en piercings laat je thuis.'
  },
  /* Voorbeeld van de mails die de achterkant straks automatisch verstuurt. */
  mails: function (a, b, esc) {
    var naam = esc(a.naam), m = b.moment, les = esc(b.les.naam), prijs = b.les.prijs || '€39,95';
    return [
      { moment: 'Direct', onderwerp: 'Je proefles staat vast, ' + naam,
        tekst: '<p>Hoi ' + naam + ',</p><p>Je gratis proefles ' + les + ' is op <strong>' + b.wanneer + ' om ' + m.van + ' uur</strong>, aan de Ringbaan-Noord 105C in Tilburg.</p><p>Neem sportkleding en binnensportschoenen mee. Sieraden en piercings laat je thuis.</p><p class="mail-knoppen"><span>Zet in agenda</span><span>Verplaats</span><span>Annuleer</span></p><p>Tot dan,<br>Harold, The Punch Boxing</p>' },
      { moment: '24 uur vooraf', onderwerp: 'Morgen boks je bij The Punch',
        tekst: '<p>Hoi ' + naam + ',</p><p>Morgen om ' + m.van + ' uur is je proefles. We verwachten je.</p><p class="mail-knoppen"><span>Route</span><span>Verplaats</span></p>' },
      { moment: '2 uur vooraf', onderwerp: 'Tot straks, ' + naam,
        tekst: '<p>Over twee uur begint je proefles. Meld je bij binnenkomst bij de trainer, dan helpen we je op weg.</p><p>Kun je toch niet? Laat het even weten.</p><p class="mail-knoppen"><span>Bel Harold</span></p>' },
      { moment: 'De dag erna', onderwerp: 'Hoe was je eerste training?',
        tekst: '<p>Hoi ' + naam + ',</p><p>Goed dat je er was. Smaakt het naar meer? ' + les + ' kan vanaf <strong>' + prijs + ' per 4 weken</strong>.</p><p class="mail-knoppen"><span>Schrijf je in</span><span>Stel een vraag</span></p>' }
    ];
  }
};
