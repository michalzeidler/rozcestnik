# Rozcestník

Statický Vite web nasazovaný na `https://michalzeidler.github.io/rozcestnik/`. Přihlašuje přes stejný Supabase projekt jako aplikace Skupiny, Classroom a Třídní služby.

## Připojení k Supabase

V GitHub repozitáři otevřete **Settings → Secrets and variables → Actions → Variables** a vytvořte:

- `VITE_SUPABASE_URL` – Project URL ze Supabase projektu `rozcestnik`
- `VITE_SUPABASE_ANON_KEY` – veřejný anon/publishable klíč (nikdy service-role klíč)

Workflow sestaví web při pushi do `main` a publikuje vygenerované soubory do kořene větve `main`, což zachovává aktuální GitHub Pages konfiguraci **Deploy from branch → main → /(root)**. Workflow potřebuje oprávnění Actions zapisovat do repozitáře; pokud build projde, ale publikování selže, zkontrolujte **Settings → Actions → General → Workflow permissions** a povolte read/write oprávnění.

V Supabase **Authentication → URL Configuration** ponechte Site URL `https://michalzeidler.github.io/rozcestnik/` a přidejte do Redirect URLs také:

```text
https://michalzeidler.github.io/rozcestnik/**
https://michalzeidler.github.io/skupiny/**
https://michalzeidler.github.io/classroom/**
https://michalzeidler.github.io/sluzby/**
```

Web používá stejné cookie storage jako ostatní tři aplikace. Díky `Path=/` a společnému hostu se přihlášení sdílí mezi těmito stránkami. Uživatelské účty se vytvářejí v Supabase **Authentication → Users**; tato stránka sama veřejnou registraci nenabízí.
