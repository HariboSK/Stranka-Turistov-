# Nasadenie na Dokploy

1. V Dokploy vytvor projekt a nasadenie typu **Docker Compose** z tohto repozitára. Ako compose súbor použi `docker-compose.yml`.
2. V environment variables nastav `SESSION_SECRET` na dlhý náhodný reťazec. Môžeš ho vygenerovať príkazom `openssl rand -base64 48`.
3. Priraď verejnú doménu službe `web` a nastav interný HTTP port `80`. Službu `api` nevystavuj na internet; dostupná je pre `web` v internej compose sieti. Compose používa `expose: 80`; doménu treba nastaviť v Dokploy na službe `web`.
4. Spusti deploy. Služba `web` počká na úspešný healthcheck API. `/api/*` smeruje na backend. Pri `/IMG/*` Nginx najprv obslúži súbory pribalené vo fronte a chýbajúce uploady načíta z backendu.

Compose vytvorí perzistentné volumes `api-storage` a `api-images`. Pri prvom vytvorení Docker skopíruje počiatočné JSON dáta a obrázky z image; ďalšie deploye tieto dáta zachovajú. Pred odstránením volumes si sprav zálohu, pretože obsahuje používateľské účty, zmeny obsahu webu a uploadnuté fotky.

Pri nasadení ako samostatná Dokploy aplikácia namiesto tohto Compose musí byť názov backend služby dostupný z Nginx kontajnera ako `api`; inak zmeň upstream v `nginx.conf` na jej interný názov.
