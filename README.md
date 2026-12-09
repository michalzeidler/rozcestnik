# Rozcestník

Veřejný statický rozcestník nasazovaný na `https://michalzeidler.github.io/rozcestnik/`. Samotný Rozcestník nevyžaduje přihlášení; případné přihlášení do cílových aplikací se řeší přímo v nich.

Web se sestavuje pomocí Vite a nasazuje na GitHub Pages při změně větve `main`.

## Přihlášení

Formulář v pravém horním rohu používá přihlášení e-mailem a heslem přes Supabase Auth. Pro místní vývoj zkopírujte `.env.example` do `.env.local` a nastavte `VITE_SUPABASE_URL` a `VITE_SUPABASE_ANON_KEY` z nastavení Supabase projektu.

Pro nasazení na GitHub Pages přidejte v nastavení repozitáře Actions secrets `VITE_SUPABASE_URL` a `VITE_SUPABASE_ANON_KEY`. Veřejný anon/publishable klíč patří do klientské aplikace; přístup k datům musí být chráněn pravidly Row Level Security v Supabase.
