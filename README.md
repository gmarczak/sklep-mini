# Sklep mini

Prosta aplikacja webowa (Node.js, bez zależności) stworzona jako projekt zaliczeniowy z CI/CD.
Działająca aplikacja: https://sklep-mini-gmarczak-cjgsf4excqhcdmds.swedencentral-01.azurewebsites.net/

## Endpointy

| Adres | Opis |
|---|---|
| `GET /` | strona główna |
| `GET /products` | lista produktów (JSON) |

## Uruchomienie lokalne

Wymagany Node.js 20 lub nowszy.

```sh
git clone <adres-repozytorium>
cd sklep-mini
npm start
```

Aplikacja działa na <http://localhost:3000> (port można zmienić zmienną `PORT`).

## Testy

```sh
npm test
```

## CI/CD

- `.github/workflows/ci.yml` – przy każdym Pull Requeście i pushu do `main`: sprawdzenie składni (build), testy jednostkowe i raport z wyników (podsumowanie w zakładce Actions oraz artefakt `raport-testow`).
- `.github/workflows/cd.yml` – po scaleniu do `main`: testy, a potem wdrożenie na Azure App Service.

### Konfiguracja Azure (jednorazowo)

1. W portalu Azure utwórz **App Service** (Linux, Runtime: Node 22 LTS, plan Free F1 lub B1).
2. W App Service: **Overview → Get publish profile** i pobierz plik.
3. W GitHubie: **Settings → Secrets and variables → Actions → New repository secret**
   - nazwa: `AZURE_WEBAPP_PUBLISH_PROFILE`
   - wartość: cała zawartość pobranego pliku.
4. W `cd.yml` ustaw `AZURE_WEBAPP_NAME` na nazwę swojej aplikacji.
5. Wypchnij zmianę do `main`, a aplikacja będzie dostępna pod `https://<nazwa>.azurewebsites.net`.

## Backlog

Zadania projektu: GitHub Projects. Skrypt `scripts/utworz-backlog.sh` zakłada je automatycznie.
