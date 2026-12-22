# La settimana dei bambini — repository pubblico

Leggere README.md e docs/PROGETTO.md. Questo repository contiene soltanto il sito e gli strumenti di verifica pubblicabili. Il workspace editoriale completo è separato.

- Conservare HTML/CSS/JavaScript statici e GitHub Pages; nessuna migrazione necessaria.
- catalog.json è la fonte dei dati; daily-catalog.js è generato. Non editarlo manualmente.
- Dopo modifiche: node scripts/build.cjs e node scripts/test.cjs. La generazione non pubblica.
- Controllare calendario Europe/Rome, cambio ora, fine evento, filtri, mobile, tastiera, focus, dialoghi e movimento ridotto secondo la modifica.
- Preservare grafica illustrata, orologio verde, weekend distinti, Gratis spento all’avvio, righe espandibili sotto dieci risultati.
- Non inventare eventi, date, età, prezzi, disponibilità o provenienza. Verificare le singole fonti originali; lo scorrimento del calendario non aggiorna la verifica.
- Verificatore (Manlio, 1° dicembre 2026): in ogni giro eventi (lunedì, giovedì, eventi letti dal computer di Manlio), dopo la raccolta e prima della PR, un sotto-agente separato che non ha fatto la ricerca ricontrolla sulla pagina dell'organizzatore ogni evento nuovo (data, ora, luogo, organizzatore, età, prezzo, prenotazione, edizione dell'anno, regole, doppioni) e dà il verdetto confermato / da completare / scartato. Si pubblicano solo i confermati; un dato non letto resta vuoto. Con tre eventi nuovi o meno ricontrolla il giro stesso. Procedura nel workspace privato: METODO-SETTIMANALE.md, regola 8; sintesi in docs/FONTI-EVENTI.md.
- Età (Manlio, 22 dicembre 2026): se la pagina dell'organizzatore non dice l'età, cercare la scheda dello spettacolo sul sito di chi lo produce (compagnia, museo, programma della stagione) e citarla in verificationMethod. Se non si trova resta «Età non indicata» con ageMinMonths/ageMaxMonths vuoti: sulla scheda non appare l'etichetta. L'etichetta «tutti» compare solo se ageLabel dice «tutti/tutte».
- Ogni attività pubblicata richiede illustrazione originale associata nel catalogo. Conservare quella delle repliche. Immagini ufficiali soltanto con metadati e condizioni di riuso documentate.
- Non pubblicare note di ricerca, credenziali, PDF di lavoro, copie storiche o piste non confermate.
- Prima di pubblicare confrontare main remoto; non sovrascrivere cambiamenti concorrenti. Verificare la distribuzione e annotare il commit nel registro editoriale privato.
- La riserva prevista è di tredici giorni. Segnalare lacune e copertura parziale senza dichiarare assenza di eventi nel territorio.
- Pagina Eventi (dal 1/12/2026): ogni evento nuovo va messo in un gruppo in gruppi-eventi.json (id evento → show, storie, lab, musei, musica, feste, varie: Spettacoli; Storie e libri; Laboratori e lavoretti; Musei, scienza e natura; Musica e movimento; Feste e mercatini; Varie). Senza gruppo l'evento finisce nel gruppo della sua categoria.
- Mappa degli eventi: prima del build lanciare node scripts/coordinate.cjs, così i luoghi nuovi hanno le coordinate e compaiono sulla mappa. La cartina di fondo è già pronta (img/mappa-eventi, scripts/mappa-base.py): non va rifatta a ogni giro.
- Tasto Gratuito: conta solo costBand "free" (la fonte dice gratis); prezzo sconosciuto non è gratis. Tasto Torino: municipality "Torino".
