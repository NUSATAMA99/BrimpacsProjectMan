# BRIMPACS Backend — Google Apps Script (`clasp`)

## Setup
1. Install dependencies / login via clasp:
   ```bash
   clasp login
   ```
2. Copy `.clasp.json.example` to `.clasp.json` and fill in your Apps Script `scriptId` (or run `clasp create --type webapp --rootDir src`).
3. Push source to Apps Script:
   ```bash
   clasp push
   ```
4. In Apps Script **Project Settings → Script Properties**, add:
   - `GAS_API_SECRET`: strong random secret matching `frontend/.env.local` (`GAS_API_SECRET`).
5. Deploy as **Web App** (Execute as: `Me`, Who has access: `Anyone` — protected by `GAS_API_SECRET` in `doPost`).
