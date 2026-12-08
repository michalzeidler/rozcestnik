TO-DO

Přidat projekt B (navazující stránky), připojit na Supabase projektu A (zasedák)
**Synchronizace přes Edge Functions a Webhooky**
při registraci v Projektu A okamžitě a na pozadí vytvořil identický záznam v auth.users v Projektu B (se stejným UUID):
	1. V Projektu A nastavíš Database Webhook, který se spustí pokaždé, když vznikne nový řádek v tabulce auth.users.
	2. Webhook zavolá Supabase Edge Function.
	3. Tato funkce použije service_role klíč Projektu B a přes Admin API (supabase.auth.admin.createUser()) v něm uživatele tiše založí se stejným ID i e-mailem.


HODINY
- hodiny (aktuální čas)
- stopky
- časovač
- stanoviště (časovač + pauza na protočení)

SKUPINY (ikona dětí)
- losování
- generátor (podle počtu žáků, podle počtu skupin)
- rozdělení do dvojic
- 

CLASSROOM
- kopie

TURNAJ
TŘIDNÍ SLUŽBY
