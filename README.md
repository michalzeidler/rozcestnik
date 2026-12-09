# Rozcestník

Veřejný statický rozcestník nasazovaný na `https://michalzeidler.github.io/rozcestnik/`. Prohlížení a otevírání aplikací nevyžaduje přihlášení. Volitelné přihlášení je dostupné vpravo nahoře.

## Sdílené přihlášení

V GitHub repozitáři **rozcestnik** nastavte v **Settings → Secrets and variables → Actions → Variables** stejné hodnoty jako v repozitářích Skupiny, Classroom a Třídní služby:

- `VITE_SUPABASE_URL` – Project URL společného Supabase projektu
- `VITE_SUPABASE_ANON_KEY` – veřejný anon/publishable key (nikdy service-role key)

Rozcestník a cílové aplikace ukládají Supabase session do cookies s `Path=/` na společné doméně `michalzeidler.github.io`. Po přihlášení zde tak lze otevřít Skupiny, Classroom nebo Třídní služby bez dalšího přihlášení. Bez session se aplikace otevřou normálně a samy si vyžádají přihlášení.

Workflow sestaví a nasadí web při změně větve `main`.
