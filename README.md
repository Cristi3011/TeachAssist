# TeachAssist

TeachAssist este o platformă web pentru gestionarea cursurilor și activităților
universitare. Studenții pot accesa cursurile la care sunt înscriși, materialele,
anunțurile și temele; profesorii pot administra cursurile și activitatea
studenților. Platforma include și un asistent conversațional care folosește
Gemini prin API.

## Funcționalități

### Studenți

- Vizualizarea cursurilor și a invitațiilor primite.
- Acceptarea sau refuzarea invitațiilor la cursuri.
- Consultarea anunțurilor, materialelor și temelor.
- Încărcarea și vizualizarea predărilor pentru teme.
- Consultarea notelor și a prezențelor.
- Confirmarea prezenței prin scanarea codului QR al cursului.
- Utilizarea chatului TeachAssist AI pentru explicații și întrebări.

### Profesori

- Crearea și administrarea cursurilor.
- Invitarea studenților la curs.
- Publicarea anunțurilor, temelor și materialelor.
- Consultarea predărilor și oferirea notelor sau comentariilor private.
- Generarea sesiunilor de prezență cu cod QR și consultarea evidenței.
- Consultarea listei studenților înscriși.

### Administratori

- Acces la secțiunea de administrare pentru gestionarea utilizatorilor și
  invitațiilor.

### TeachAssist AI

- Chat conversațional accesibil utilizatorilor autentificați.
- Răspunsuri generate de un model Gemini configurat prin API.
- Istoricul conversației este păstrat temporar în pagina deschisă; nu este
  salvat în baza de date.

> Asistentul AI nu este încă conectat la materialele cursurilor și nu folosește
> căutare RAG. Răspunsurile pot conține erori și trebuie verificate.

## Tehnologii

- **Frontend:** Angular, TypeScript, HTML și SCSS.
- **Backend:** NestJS, TypeScript și REST API.
- **Bază de date:** PostgreSQL, gestionat prin TypeORM.
- **Autentificare:** JWT și roluri de utilizator.
- **Fișiere:** stocare compatibilă cu Amazon S3 pentru fluxurile configurate.
- **Asistent AI:** Gemini API.

## Structura repository-ului

```text
TeachAssist/
├── backend/       # API NestJS, module și entități TypeORM
├── frontend/      # Aplicația Angular
├── package.json   # Comenzi pentru pornirea aplicației
└── README.md
```

Modulele backend principale includ utilizatori, autentificare, cursuri,
înscrieri, invitații, anunțuri, teme, prezențe, stocare și AI.

## Cerințe

- Node.js și npm (Angular 21 necesită o versiune Node.js compatibilă cu Angular
  CLI instalat).
- PostgreSQL.
- O cheie API Gemini pentru funcționalitatea de chat.
- Configurare S3 compatibilă, dacă se folosesc fluxurile de încărcare fișiere
  care depind de S3.

## Instalare și configurare

1. Clonează repository-ul și instalează dependențele din rădăcină:

   ```bash
   git clone https://github.com/Cristi3011/TeachAssist.git
   cd TeachAssist
   npm install
   ```

2. Instalează dependențele backend și frontend:

   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   cd ..
   ```

3. Configurează conexiunea PostgreSQL. În versiunea curentă, setările
   TypeORM sunt definite în `backend/src/app.module.ts`. Configurează o bază de
   date locală și actualizează setările pentru mediul tău.

4. Creează `backend/.env` local. Nu adăuga cheia API sau credentialele în Git:

   ```dotenv
   PORT=3000
   GEMINI_API_KEY=cheia_ta_gemini
   GEMINI_MODEL=gemini-3.5-flash-lite

   AWS_REGION=eu-central-1
   S3_BUCKET=numele_bucketului
   AWS_ACCESS_KEY_ID=cheia_access
   AWS_SECRET_ACCESS_KEY=cheia_secret
   # Opțional, pentru un endpoint S3 compatibil:
   S3_ENDPOINT=
   S3_FORCE_PATH_STYLE=false
   ```

   Modelul Gemini trebuie să fie disponibil pentru cheia și proiectul Google
   folosite. Dacă nu ai nevoie momentan de stocarea S3, poți omite variabilele
   AWS; funcțiile care depind de S3 nu vor putea genera URL-uri de upload.

5. Verifică dacă `.env` și folderele `node_modules` sunt ignorate de Git înainte
   să faci commit.

## Pornirea aplicației în dezvoltare

Din rădăcina proiectului:

```bash
npm run dev
```

Aceasta pornește:

- API-ul NestJS la `http://localhost:3000`
- aplicația Angular la `http://localhost:4200`

Frontend-ul folosește `frontend/proxy.conf.json` pentru a redirecționa
cererile `/api/*` către backend. Pentru a porni separat:

```bash
npm run server
npm run client
```

Comenzile separate se rulează în terminale diferite.

## Autentificare și acces

- Autentificarea se face prin endpoint-urile `/users/register` și `/users/login`.
- API-ul returnează un JWT folosit pentru endpoint-urile protejate.
- Înregistrarea este condiționată de existența unei invitații pentru adresa de
  email.
- Rolurile utilizate în aplicație sunt student, profesor și administrator.
- Endpoint-ul AI este `POST /ai/chat` și necesită header-ul
  `Authorization: Bearer <JWT>`.

Exemplu de cerere pentru chat:

```http
POST /api/ai/chat
Content-Type: application/json
Authorization: Bearer <JWT>
```

```json
{
  "message": "Explică-mi recursivitatea",
  "history": []
}
```

Răspunsul conține textul generat în câmpul `reply`.

## Comenzi utile

```bash
# Din rădăcina repository-ului
npm run dev
npm run server
npm run client

# Backend
cd backend
npm run build
npm test

# Frontend
cd frontend
npm run build
npm test
```

## Configurație și securitate

- Nu publica `backend/.env`, chei Gemini, credențiale AWS sau parole.
- Nu expune cheia Gemini în Angular; apelurile către model se fac din backend.
- Pentru deployment, folosește secretele furnizorului de hosting, nu un fișier
  `.env` comis în repository.
- Setările PostgreSQL sunt momentan în codul `backend/src/app.module.ts`;
  mută-le în variabile de mediu înainte de deployment.
- Configurează politica CORS, secretele JWT, limitele de cereri și regulile
  pentru date personale înainte de utilizarea în producție.
- Răspunsurile generate de AI pot fi incorecte și trebuie verificate de
  utilizator.
