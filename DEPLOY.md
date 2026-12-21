# Nasadenie na Dokploy

Frontend aj API teraz bežia v jednom Node kontajneri. V Dokploy môžeš nasadiť repozitár ako Docker aplikáciu z root `Dockerfile` alebo ako Docker Compose z `docker-compose.yml`.

1. Nastav `SESSION_SECRET` na dlhý náhodný reťazec (napríklad výstup `openssl rand -base64 48`).
2. Priraď doménu aplikácii alebo Compose službe `web` a nastav interný HTTP port **3001**.
3. Nasaď aplikáciu. API je dostupné cez rovnakú doménu na `/api/*`; obrázky sú dostupné cez `/IMG/*`.

Pri Compose nasadení sa dáta a uploady uchovávajú vo volumes `api-storage` a `api-images`. Pri obyčajnom Dockerfile nasadení nastav v Dokploy trvalé volumes na `/app/server/storage` a `/app/public/IMG`, aby sa údaje zachovali pri redeployi.
