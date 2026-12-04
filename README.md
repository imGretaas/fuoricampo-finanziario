# Cassa Cene 4GV 🍽️⚽

Piccola webapp per gestire la cassa comune delle cene con gli amici del calcio.
Funziona da smartphone, si pubblica gratis su **GitHub Pages** (nessun server) e salva lo storico in un **file Excel su Google Drive**.

## Cosa fa

- **Cassa**: saldo attuale, totale raccolto e speso, spese per categoria, ultimi movimenti.
- **Prossima cena**: chi ha già pagato compare con la spunta verde ✅, chi deve ancora pagare con ⏳.
- **Cena**: scegli la data (anche futura), segna per ogni persona *Viene* e *Pagato* (la riga diventa verde). L'importo raccolto si calcola da solo (pagati × quota) ma si può correggere.
- **Nuovi partecipanti**: dalla schermata Cena ("Nuovo partecipante") o da *Altro → Partecipanti*. Restano nell'elenco per le cene successive.
- **Spesa**: una o più voci (es. pane 6 €, ali 20 €, Conad 36 €), ognuna con categoria, collegate a una cena. La cassa scala in automatico.
- **Storico**: tutti i movimenti divisi per mese, con il saldo dopo ogni operazione, filtrabili per entrate/uscite/categoria. Tocca un movimento per modificarlo o eliminarlo.
- **Da incassare**: chi si è iscritto a una cena ma non ha ancora pagato, con il pulsante "Ha pagato".
- **Excel**: scarica o carica il file `.xlsx` in qualsiasi momento (accetta anche la lista giocatori originale).

## 1. Pubblicare su GitHub Pages (5 minuti)

1. Crea un repository su GitHub (es. `cassa-cene`), anche privato se hai GitHub Pro, altrimenti pubblico.
2. Carica `index.html`, `sw.js` e `favicon.svg` (*Add file → Upload files*). `sw.js` serve per aprire l'app anche senza connessione.
3. *Settings → Pages → Source: Deploy from a branch → main / (root) → Save*.
4. Dopo un minuto l'app è su `https://TUO-UTENTE.github.io/cassa-cene/`.
5. Sul telefono apri il link e usa *Condividi → Aggiungi a schermata Home*: si apre come un'app.

L'app funziona subito anche senza Drive: in quel caso i dati restano solo sul telefono (bollino "Solo locale"). Ricordati di scaricare ogni tanto l'Excel da *Altro*.

## 2. Collegare Google Drive (una volta sola, ~10 minuti)

Serve un "Client ID" di Google, gratuito:

1. Vai su <https://console.cloud.google.com/> e crea un progetto (es. "Cassa Cene").
2. *API e servizi → Libreria* → cerca **Google Drive API** → *Abilita*.
3. *API e servizi → Schermata consenso OAuth* (Google Auth Platform):
   - tipo utente **Esterno**, nome app "Cassa Cene", la tua email;
   - in *Pubblico / Test users* aggiungi gli indirizzi Gmail di chi userà l'app (es. Matteo), oppure pubblica l'app ("In produzione").
4. *Credenziali → Crea credenziali → ID client OAuth*:
   - tipo **Applicazione web**;
   - *Origini JavaScript autorizzate*: `https://TUO-UTENTE.github.io` (senza percorso finale).
5. Copia il Client ID (`…apps.googleusercontent.com`) e:
   - **o** incollalo in `index.html` nella riga `GOOGLE_CLIENT_ID: ""` (consigliato: vale per tutti i telefoni);
   - **o** incollalo dall'app in *Altro → Google Drive*.
6. Nell'app: *Altro → Accedi con Google Drive*.
   - Se il file non esiste, l'app crea **`Cassa_Calcio_4GV.xlsx`** nel Drive con i dati presenti sul telefono.
   - Se esiste già (creato dall'app su un altro telefono), lo carica.

Da quel momento ogni modifica viene salvata su Drive dopo un secondo (bollino "✓ Su Drive"). Se il file è stato cambiato da un altro telefono, l'app chiede se ricaricare o sovrascrivere.

**Privacy**: l'app usa il permesso `drive.file`, quindi vede *solo* il file che crea lei, non il resto del Drive.

> Hai già un file Excel della cassa? Aprilo da *Altro → Carica .xlsx* **prima** di collegare Drive: l'app lo carica e poi lo crea su Drive.

## Azzerare il saldo (inizio anno)

In *Altro → Impostazioni → Azzera saldo…* ci sono due modalità:

- **Azzera solo il saldo**: lo storico resta. L'app aggiunge un movimento "Azzeramento saldo" pari al saldo, che quindi va a 0. Questo movimento non viene contato nelle statistiche delle spese.
- **Nuova stagione**: prima salva un backup sul telefono, scarica l'Excel della stagione chiusa e, se Drive è collegato, ne mette una copia su Drive (`Cassa_<stagione>_archivio.xlsx`). Poi svuota cene, presenze e spese. Partecipanti e categorie restano. Il saldo iniziale riparte da 0, oppure dal saldo attuale se scegli di riportarlo.

## Senza connessione

- Ogni modifica viene salvata **subito sul telefono**, anche offline. Drive viene aggiornato dopo.
- Se manca la rete, in home compare l'avviso "Sei offline". Appena la connessione torna, l'app invia da sola le modifiche a Drive. Se è passata più di un'ora, oppure se l'app era stata chiusa, Google chiede di rientrare: basta toccare **Invia** nell'avviso.
- Il pallino sull'icona nuvola in alto indica lo stato: verde = salvato su Drive, giallo = in attesa (offline o da inviare), rosso = errore.
- Se intanto un altro telefono ha modificato il file su Drive, l'app chiede se tenere i dati di Drive o quelli del telefono.
- Grazie a `sw.js`, l'app si apre anche senza rete, purché sia già stata aperta almeno una volta con la connessione.
- **Backup sul telefono** (*Altro*): l'app tiene le ultime 10 copie dei dati. Ne crea una al giorno e una prima di ogni sovrascrittura (caricamento da Drive, import di un file, ripristino). Ogni copia si può ripristinare o scaricare in Excel.

## Struttura del file Excel

Il file segue lo stesso schema del foglio di Matteo:

| Foglio | Contenuto |
|---|---|
| **Overview** | Una riga per partecipante. Per ogni cena ci sono due colonne: *Partecipa* (x) e *Pagato* (importo). In fondo ci sono le righe **TOTALE** (iscritti e raccolto) e **NOTE** |
| **Spese** | Un solo foglio con una riga per acquisto: Data, Spesa, Importo, Categoria, Per la cena, ID. Ha i filtri attivi e il totale in fondo |
| **Dati** | Elenco dei partecipanti con Ruolo e Attivo (SI/NO). A destra le impostazioni: stagione, quota cena, saldo iniziale, categorie |
| **Entrate** | Altre entrate (sponsor, donazioni, azzeramenti) |
| **Registro cassa** | Solo da leggere: tutti i movimenti con il saldo progressivo |

Le regole per modificarlo a mano:
- Si può modificare anche a mano, senza rinominare fogli o colonne.
- Nel foglio Overview, per segnare un pagamento basta scrivere l'importo, o una x, nella colonna *Pagato*.
- Per aggiungere una spesa a mano basta una riga nuova nel foglio Spese. Se *Per la cena* è vuota, la spesa resta senza cena collegata.
- L'app legge anche i fogli separati `Spesa GGMMAA` (come `Spesa 041226`). Se in quei fogli manca la colonna *Per la cena*, collega la spesa alla cena successiva entro 14 giorni.
- L'app legge anche il vecchio formato con solo `LISTA GIOCATORI` / `LISTA DIRIGENTI/COLLABORATORI`.

## Dati iniziali inseriti

Presi dalla lista giocatori e dagli appunti cartacei (solo totali, senza i nomi delle singole cene passate):

| Cena | Raccolti | Spesa |
|---|---|---|
| 30/09/2026 | 125 € | 95 € |
| 11/11/2026 | 115 € | 70 € |
| 02/12/2026 | 90 € | 62 € (pane 6, ali 20, Conad 36) |

Saldo risultante: **103 €**. Negli appunti è scritto "cassa al 3/12 = 100 €": ci sono **3 € di differenza** da verificare (forse una voce di spesa mancante). Se serve, aggiungi una spesa da 3 € o correggi un importo.
