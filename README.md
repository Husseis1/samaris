# Samaris

Samaris tunnistaa, kun vieras satelliitti alkaa sovittaa ratansa toisen satelliitin kanssa. Se lukee ratadatan (TLE), havaitsee ratamuutokset ja pisteyttää jokaisen kohteen suhteessa suojattaviin satelliitteihin. Jokaisen hälytyksen mukana tulevat selkokieliset perustelut.

Nimi yhdistää arabian sanan *samāʾ* (taivas) ja sanan *iris* (silmän värikalvo): taivaan silmä.

Repossa on kaksi sivua:

- `index.html`: etusivu (tuotteet, toimintaperiaate, kohderyhmät, pilottitarjous)
- `app.html`: alusta (lähestymiskartta, aikajana, hälytykset, uhka-arvio, kohdetaulukko, oman TLE-datan syöttö)

Kaikki lasketaan selaimessa, eikä palvelinta tarvita.

## Käynnistys

```bash
python3 -m http.server 8000
```

Avaa sitten `http://localhost:8000`. Sivun voi julkaista sellaisenaan myös GitHub Pagesissa.

## Miten analyysi toimii

1. **Propagointi** (`assets/orbit.js`): Kepler-rata ja J2-häiriön sekulaarit termit (nousevan solmun ja perigeumin kiertyminen). Malli riittää ratatasojen ja korkeuksien seurantaan, mutta tarkkaan törmäyslaskentaan tarvitaan SGP4 ja kovariansseja.
2. **Ratamuutosten tunnistus** (`assets/analysis.js`): edellinen ratatieto propagoidaan uuden ratatiedon hetkeen. Ratamuutokseksi tulkitaan tilanne, jossa paikkaero on yli 8 km, korkeus muuttuu yli 1 km tai ratataso kääntyy yli 0,02°.
3. **Parimittarit vuorokausittain**: ratatasojen välinen kulma, korkeusero (isoakselin puolikas) ja vuorokauden lähin etäisyys (karkea haku 150 s:n välein ja tarkennus ternäärihaulla).
4. **Aiepisteet** (14 vuorokauden ikkuna):

| Havainto | Pisteet |
|---|---|
| Ratamuutoksilla kavennettu ratatasojen eroa, yli 30 % | 3 (alle 30 %: 1) |
| Korkeuserot pienentyneet ratamuutoksilla yli 10 km | 1 |
| Ratamuutokset (lähestymisen yhteydessä) | 1 per muutos, enintään 4 (muuten 1) |
| Sama ratataso (alle 0,5°) ja korkeusero alle 20 km | 3 |
| Lähin etäisyys alle 50 km / alle 100 km | 3 / 2 |
| Alle 100 km etäisyydellä vähintään 5 vrk | 4 |
| Lähentyminen kohdistuu vain tähän satelliittiin | 1 |

Vähintään 8 pistettä tarkoittaa korkeaa riskiä ja 4–7 pistettä seurattavaa. Alle 10 km:n ohitus ilman ratamuutoksia luokitellaan satunnaiseksi lähiohitukseksi.

## Oma data

Liitä alustan "Oma ratadata" -kenttään TLE-rivejä (2- tai 3-rivinen muoto). Kun samalla kohteella on useita TLE-ratatietoja eri päiviltä, niistä muodostuu aikasarja. Merkitse suojattavat ja tunnetusti vieraat kohteet NORAD-numeroilla. Historiadataa saa esimerkiksi CelesTrakista ja Space-Trackista.

## Esimerkkiskenaario

`assets/sample.js` luo 61 vuorokauden keksityn skenaarion. Siinä on kolme suojattavaa tutkasatelliittia (PI-1–3), kaksi vierasta satelliittia, neljä tietoliikennesatelliittia ja viisi romukappaletta. VIERAS-A tekee kuusi ratatasomuutosta, asettuu PI-2:n ratatasoon ja jää seuraamaan sitä noin 45 km:n päähän. Kaikki nimet ja tapahtumat ovat keksittyjä.

## Rakenne

```
index.html          etusivu
app.html            alusta
assets/site.css     yhteiset tyylit
assets/landing.css  etusivun tyylit
assets/app.css      alustan tyylit
assets/orbit.js     ratamekaniikka, TLE:n luku ja kirjoitus
assets/sample.js    esimerkkiskenaario
assets/analysis.js  ratamuutokset, parimittarit, aiepisteet ja hälytykset
assets/importer.js  TLE-datan tuonti
assets/plot.js      lähestymiskartta ja aikajana
assets/ui.js        hälytykset, kohteet ja uhka-arvio
assets/main.js      käynnistys ja ohjaimet
```

## Jatkokehitys

- SGP4-propagointi ja TLE-historian automaattinen haku Space-Trackista
- Kovarianssipohjainen törmäystodennäköisyys
- Ilmoitukset sähköpostiin tai Slackiin
- Oman sensoridatan tuonti (optiset ja tutkahavainnot)
