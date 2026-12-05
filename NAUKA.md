# Przewodnik: co musisz zrobić w projekcie i po co

Ten plik jest dla Ciebie. Nie zostawiaj go w repozytorium oddawanym na zaliczenie, albo usuń przed oddaniem.

Cały projekt to jedna idea: **kod trafia na serwer automatycznie i sprawdzany jest przez maszynę, a nie przez człowieka.** To właśnie jest DevOps. Aplikacja jest tylko pretekstem, dlatego ma kilkadziesiąt linii.

Dwa pojęcia, które musisz umieć wytłumaczyć:

- **CI (Continuous Integration)**: przy każdej zmianie maszyna sama buduje projekt i odpala testy. Wiesz od razu, czy zmiana nic nie zepsuła.
- **CD (Continuous Delivery/Deployment)**: gdy zmiana jest dobra i trafia do `main`, maszyna sama wrzuca ją na serwer.

```
Ty piszesz kod → Pull Request → CI: build + testy → merge do main → CD: wdrożenie na Azure → aplikacja działa publicznie
```

---

## Kolejność pracy

Rób punkty po kolei. Każdy następny opiera się na poprzednim.

### 2. Repozytorium i Git (rób jako pierwsze)

**Po co:** Git zapamiętuje historię zmian, a GitHub to miejsce, z którego pipeline'y mogą korzystać.

```sh
cd sklep-mini
git init -b main
git add .
git commit -m "Pierwsza wersja aplikacji"
gh repo create sklep-mini --private --source=. --push
```

(Bez `gh`: utwórz puste repo na github.com i wykonaj polecenia, które GitHub pokaże: `git remote add origin ...` i `git push -u origin main`.)

**Wymaganie "branch + Pull Request zmergowany do main":**

```sh
git switch -c dodaj-produkt          # nowa gałąź
# zmień coś w app.js, np. dodaj produkt
git add . && git commit -m "Dodaj nowy produkt"
git push -u origin dodaj-produkt
gh pr create --fill                  # otwiera Pull Request
```

Potem scal PR na GitHubie (przycisk Merge). Wykładowca zobaczy gałąź i zmergowany PR.

**Ćwiczenie:** zanim scalisz PR, zobacz w zakładce *Files changed*, co dokładnie się zmieniło. Tak działa code review.

**Wykładowca musi mieć dostęp**, więc dodaj go w *Settings → Collaborators* albo zrób repo publiczne.

### 1. Backlog (Taski)

**Po co:** planowanie pracy. Każde zadanie to *issue*, a *GitHub Projects* to tablica, na której widać, co jest do zrobienia, w trakcie i zrobione.

```sh
gh auth refresh -s project
bash scripts/utworz-backlog.sh
```

Skrypt zakłada projekt i 6 zadań. Otwórz zakładkę **Projects** w repo i przeciągaj karty między kolumnami.

**Powiązanie commitów z zadaniami:** w treści commita lub PR-a wpisz `Closes #3`. GitHub połączy je i sam zamknie issue po merge'u. Zrób tak przynajmniej w kilku commitach.

### 3. Aplikacja + testy

Otwórz `app.js`. Funkcja `handle` robi to samo, co każdy serwer WWW: patrzy, jaki adres zapytano, i odsyła odpowiedź. Mamy dwa adresy:

- `/` zwraca stronę HTML,
- `/products` zwraca listę produktów jako JSON.

Uruchom i sprawdź sam:

```sh
npm start
# w drugim terminalu:
curl http://localhost:3000/
curl http://localhost:3000/products
```

**Testy jednostkowe** to małe programy, które sprawdzają, czy kod robi to, co powinien. Otwórz `tests/app.test.js`. Każdy `test(...)` to jeden scenariusz. Test uruchamia serwer, wysyła zapytanie i sprawdza odpowiedź.

```sh
npm test
```

**Ćwiczenie (ważne):** w `app.js` zmień cenę produktu na `0` i uruchom `npm test`. Jeden test powinien się wysypać. Przywróć cenę. Dopiero gdy zobaczysz czerwony test, rozumiesz, po co jest CI.

### 4. Pipeline CI

Otwórz `.github/workflows/ci.yml`. To plik YAML opisujący, co ma zrobić maszyna GitHuba:

| Fragment | Znaczenie |
|---|---|
| `on: pull_request, push na main` | kiedy się uruchamia |
| `runs-on: ubuntu-latest` | na jakiej maszynie |
| `actions/checkout` | pobierz kod repozytorium |
| `actions/setup-node` | zainstaluj Node.js |
| `node --check` | **build**: czy kod w ogóle się parsuje |
| `node --test ...` | uruchom testy i zapisz wyniki do plików |
| `if: always()` | wykonaj krok nawet gdy testy się wysypały |
| `GITHUB_STEP_SUMMARY` | wynik pokazuje się na stronie przebiegu |
| `upload-artifact` | plik z raportem do pobrania |

Gdzie to zobaczyć: zakładka **Actions** w repo, a w Pull Requeście sekcja *Checks* na dole.

**Ćwiczenie:** otwórz PR ze zepsutym testem. Zobacz czerwoną ikonę i odczytaj raport. Napraw, wypchnij, a ikona zzielenieje.

### 5. Pipeline CD (wdrożenie na Azure)

**Po co:** po merge'u do `main` aplikacja sama pojawia się w internecie.

Jak to działa: `cd.yml` ma dwa joby. `test` odpala testy, a `deploy` (z `needs: test`, czyli tylko po zielonych testach) wysyła kod do Azure. Do logowania służy **publish profile**: plik z danymi dostępowymi do Twojej aplikacji w Azure. Trzymasz go w **GitHub Secrets**, żeby nie leżał w kodzie.

**Kroki w Azure (portal.azure.com):**
1. *Create a resource → Web App*.
2. Publish: **Code**, Runtime stack: **Node 22 LTS**, System: **Linux**, plan: **Free F1** (dla studentów: konto *Azure for Students*).
3. Nazwa aplikacji musi być unikalna, np. `sklep-mini-twojenazwisko`. Stanie się adresem `https://<nazwa>.azurewebsites.net`.
4. Po utworzeniu: *Overview → Get publish profile*, pobierz plik.

**Kroki w GitHubie:**
1. *Settings → Secrets and variables → Actions → New repository secret*.
2. Nazwa: `AZURE_WEBAPP_PUBLISH_PROFILE`, wartość: cała zawartość pobranego pliku.
3. W `cd.yml` zmień `AZURE_WEBAPP_NAME` na swoją nazwę z Azure.
4. Scal cokolwiek do `main` i obserwuj *Actions*.

**Sprawdzenie:** otwórz `https://<nazwa>.azurewebsites.net/products` w przeglądarce. Pierwsze uruchomienie na planie Free może trwać chwilę.

**Gdy nie działa:** w Azure *Log stream* pokazuje logi aplikacji, a w GitHubie zakładka *Actions* pokazuje, który krok padł. Najczęstsze przyczyny to źle wklejony secret i inna nazwa aplikacji niż w `cd.yml`.

### 6. Prezentacja (0-2 pkt, najwięcej punktów)

Pokaż w tej kolejności (3-5 minut):
1. Działającą aplikację pod publicznym adresem (`/` i `/products`).
2. Zmianę w kodzie → Pull Request → zielone checki CI → merge.
3. Zakładkę Actions: jak CD wdrożył zmianę na Azure.
4. Backlog w Projects i powiązane issue.

**Pytania, które mogą paść, wraz z odpowiedziami:**

- *Czym różni się CI od CD?* CI buduje i testuje każdą zmianę, a CD wdraża ją na serwer.
- *Co się stanie, jeśli test nie przejdzie?* Check w PR jest czerwony. W `cd.yml` job `deploy` ma `needs: test`, więc nie wystartuje i zła wersja nie trafi na serwer.
- *Gdzie trzymasz dane dostępowe do Azure?* W GitHub Secrets. Nie ma ich w kodzie ani w historii gita.
- *Co robi plik `ci.yml`?* Opisuje workflow: wyzwalacz, maszynę i kroki, czyli checkout, instalację Node, build i testy z raportem.
- *Na czym stoi aplikacja w Azure?* Na usłudze App Service (PaaS): Azure zarządza serwerem, a Ty dostarczasz tylko kod. Komenda startowa to `npm start`, a port podaje zmienna `PORT`.
- *Po co Pull Request, skoro mogę pushować do main?* Żeby zmiana była sprawdzona przez CI i przejrzana, zanim trafi na produkcję.
- *Jak zrobiłbyś rollback?* Cofnąć commit na `main` (`git revert`), a CD wdroży poprzednią wersję.

---

## Gdy wszystko działa

Dopiero wtedy możesz dobrać 3 punkty "do wyboru". Najłatwiejsze na tej bazie: **Konteneryzacja** (jeden Dockerfile), **Sekrety** (już używasz GitHub Secrets, dodaj Key Vault albo opisz to w README) i **Quality Gate** (w *Settings → Branches* wymuś zielone CI przed merge'em).
