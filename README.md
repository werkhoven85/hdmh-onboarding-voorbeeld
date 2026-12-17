# Pre-boardingpagina Humanitas DMH

Een statische webpagina (HTML, CSS en een klein beetje JavaScript) met de pre-boardinginformatie voor nieuwe medewerkers. De pagina wordt getoond in **AFAS OutSite** (werkenbijhumanitasdmh.nl) via een **integratiepagina**: een iFrame onder het logo en menu van OutSite.

Er is geen build-stap, framework of database nodig. Upload de map naar een webserver met HTTPS en het werkt.

## Bestanden

```
index.html          De pagina: alle teksten staan hier
css/onboarding.css  Alle opmaak, met huisstijlkleuren als variabelen bovenaan
js/onboarding.js    Aftelklok, checklist, AFAS-link en iFrame-hoogte
img/
  hero-groep.jpg    Grote foto bovenaan (1800 px breed)
  groep-buiten.jpg  Foto bij de missie
  team.png          Ronde teamfoto (transparant)
```

## Teksten aanpassen

Alle teksten staan in `index.html`. De pagina is verdeeld in acht genummerde blokken, elk met een duidelijke commentaarkop, bijvoorbeeld:

```html
<!-- ============================================================
     6. EERSTE WERKDAG – checklist + praktische tips
     ============================================================ -->
```

1. **Hero**: welkom en de aftelklok
2. **Kerninfo**: vier korte feiten in een donkerblauwe balk
3. **Waar we voor staan**: missie, kernwaarden, visie, geschiedenis en organisatie
4. **Ondersteuning**: zes zorgvormen en Homerun
5. **Je staat er niet alleen voor**: buddy en tijdlijn
6. **Eerste werkdag**: checklist en praktische tips
7. **Handige antwoorden**: uitklapbare vragen en miniwoordenboek
8. **Afsluiting**

Een vraag toevoegen of verwijderen: kopieer of verwijder één `<details>…</details>`-blok. Een checklistpunt toevoegen: kopieer een `<li><label class="check">…</label></li>` en geef het `<input>` een **nieuw, uniek id**. De teller ("0 van 4") past zich automatisch aan.

## Opmaak aanpassen

Bovenaan `css/onboarding.css` staan de huisstijlvariabelen:

| Variabele | Waarde | Gebruik |
|---|---|---|
| `--color-navy` | `#0F3067` | Hoofdkleur, koppen, donkere vlakken |
| `--color-sky` | `#37B1E1` | Accent |
| `--color-sun` | `#FDB900` | Geel accent (zoals het actieve menu-item op werkenbij) |
| `--radius-leaf` | `0 0 64% 0` | Het "blad"-motief: één ronde hoek rechtsonder |

De CSS is ingedeeld in genummerde hoofdstukken (variabelen, basis, layout, componenten, secties, responsive). Klassennamen volgen BEM: `.hero__card` is een onderdeel van `.hero`, en `.section--dark` is een variant van `.section`. Er zijn twee breakpoints: **900px** (tablet: alles in één kolom, tijdlijn verticaal) en **600px** (mobiel).

## Instellingen (JavaScript)

Bovenaan `js/onboarding.js` staat één blok `SETTINGS`:

```js
afasUrl: 'https://www.werkenbijhumanitasdmh.nl/mijn-sollicitaties-prs/overzicht',
startHour: 9,
```

- **afasUrl**: de OutSite-pagina waar de knop "Naar mijn gegevens in AFAS" naartoe gaat. Die opent in het hele venster, niet in het iFrame.
- **startHour**: het tijdstip waarop de aftelklok op de startdag op nul komt.

Wat het script doet:

- **Aftelklok**: de bezoeker kiest zelf de startdatum. AFAS geeft bij deze manier van koppelen geen persoonsgegevens door.
- **Checklist**: de vinkjes en de startdatum worden bewaard in `localStorage` van de browser van de bezoeker. Er gaat niets naar een server. In privévensters of bij geblokkeerde opslag werkt alles nog wel, maar wordt het niet onthouden.

## Koppelen aan AFAS OutSite

De pagina wordt in OutSite opgenomen als integratiepagina, **zonder integratiesleutels** (AFAS noemt dit methode 2).

1. Profit: *Algemeen / In & OutSite / Type pagina*, actie *Nieuw type integratie*.
2. Profit: *Algemeen / In & OutSite / Site*. Open de eigenschappen van de WerkenBij-site, ga naar het tabblad *Typen pagina* en vink het nieuwe type aan.
3. OutSite, *Sitebeheer*: *Nieuw / Pagina*. Kies het integratietype en vul de **volledige HTTPS-URL** van deze pagina in.

AFAS-documentatie: [Integratiepagina toevoegen in InSite en OutSite](https://help.afas.nl/help/NL/SE/Ins_Config_Site_iFrame.htm)

### Hoogte van het iFrame

Om een tweede scrollbalk te voorkomen, doet `onboarding.js` twee dingen:

1. AFAS voegt `?dataurl=…` toe aan de URL. Het script haalt daarmee het *sizing-script* van AFAS op en laadt het.
2. Het script stuurt de paginahoogte ook zelf naar het bovenliggende venster met `postMessage` (`{ type: 'hdmh-onboarding-height', height }`).

**Test dit in de echte OutSite.** Het precieze antwoordformaat van AFAS staat niet in de documentatie.

## Hosting: eisen

- **HTTPS is verplicht.** AFAS accepteert alleen HTTPS-pagina's als integratiepagina.
- De server moet toestaan dat de pagina in een iFrame op `werkenbijhumanitasdmh.nl` wordt getoond. Stuur dus geen `X-Frame-Options: DENY`/`SAMEORIGIN`. Gebruik je een Content-Security-Policy, zet dan `frame-ancestors https://www.werkenbijhumanitasdmh.nl` in de header.
- Verder alleen statische bestanden. Er is geen PHP, database of serverlogica nodig.

## Privacy en lettertype (AVG)

- De pagina laadt **Open Sans via Google Fonts**. Daarbij krijgt Google het IP-adres van de bezoeker te zien. Wil je dat niet, host het lettertype dan zelf. Download de `.woff2`-bestanden, zet ze in een map `fonts/`, vervang de `<link>` naar Google in `index.html` door een `@font-face` in de CSS, en verwijder de twee `preconnect`-regels.
- De pagina gebruikt geen cookies, analytics of tracking.
- Er staan bewust geen namen van medewerkers op de pagina. Wil Humanitas namen van HR-adviseurs of rayondirecteuren tonen, zet die dan alleen op een niet-openbare (ingelogde) pagina.

## Controleren na een aanpassing

- Bekijk de pagina op 375 px breed (telefoon): er mag niets horizontaal schuiven.
- Klik de vragen open en dicht, vink de checklist af en kies een startdatum.
- Controleer in OutSite of de hoogte goed meeschaalt.
