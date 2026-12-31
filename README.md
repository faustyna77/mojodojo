# Touch Piano

Interaktywne pianino 3D w Three.js zastępujące symulację robota Franka w MuJoCo. Graj dotykiem, myszą, klawiaturą lub sześcioma elektrodami ESP32. Dźwięk jest syntezowany lokalnie przez Web Audio; poziom sygnału elektrody steruje głośnością nuty. Można grać akordy.

![Trójwymiarowy fortepian](docs/images/fortepian.png)

## Uruchomienie

Wymagany Node.js 22.12+ (lub 20.19+).

```sh
npm install
npm run dev
```

Otwórz adres localhost podany przez Vite. Nie otwieraj pliku HTML bezpośrednio. MuJoCo, modele Menagerie i pakiety Pythona nie są już potrzebne. Dawne `python3 TouchBot/main.py` uruchamia teraz ten sam serwer Vite.

- **Ekran:** dotknij klawisza 3D; bliżej dolnej krawędzi klawisza dźwięk jest głośniejszy. Przeciągaj palcem po klawiszach, używaj wielu palców lub przycisków nut pod pianinem. Rysik korzysta z nacisku zgłaszanego przez urządzenie.
- **Klawiatura:** A W S E D F T G Y H U J K odpowiada C4–C5, z półtonami.
- **ESP32:** kliknij „Podłącz ESP32” w Chrome/Edge na komputerze i wybierz port USB. Web Serial wymaga localhost lub HTTPS. Zamknij monitor portu szeregowego przed połączeniem. Dźwięk włącza się po pierwszej interakcji.

## Podłączenie ESP32 krok po kroku

Kod płytki znajduje się w [`src/main.c`](src/main.c) (ESP-IDF), a konfiguracja w [`platformio.ini`](platformio.ini). Nie potrzebujesz bazy danych, MQTT ani Wi-Fi: przeglądarka czyta płytkę przez USB (Web Serial), także na stronie [mojodojo-tau.vercel.app](https://mojodojo-tau.vercel.app).

![Pięć kroków podłączenia](docs/images/kroki.svg)

### Co przygotować

- ESP32 DevKit V1 (inne warianty, np. S2 i S3, mają inne czujniki dotyku i ten kod nie jest dla nich przeznaczony).
- Kabel USB przesyłający dane, nie tylko ładujący.
- Sześć elektrod (np. kawałki folii aluminiowej lub miedzianej) i przewody.
- [PlatformIO](https://platformio.org/install): rozszerzenie do VS Code lub narzędzie `pio`.
- Chrome lub Edge na komputerze.

### Kroki

1. Odłącz płytkę i połącz elektrody z GPIO 4, 13, 14, 27, 32 i 33 (nuty C4–A4, tabela niżej). Elektrody nie mogą się stykać.

   ![Schemat połączeń ESP32 z elektrodami](docs/images/schemat.svg)

2. Pobierz kod:

   ```sh
   git clone https://github.com/faustyna77/mojodojo.git
   cd mojodojo
   ```

3. Podłącz płytkę i wgraj program: `pio run -t upload` (w VS Code przycisk **Upload**).
4. Sprawdź pomiary: `pio device monitor`. Powinny pojawiać się linie `RAW: ...` i `T,...`, a po dotknięciu elektrody jej wartość powinna spaść.
5. **Zamknij monitor** (Ctrl+C), bo zajmuje port.
6. Otwórz [stronę pianina](https://mojodojo-tau.vercel.app), kliknij **Podłącz ESP32** i wybierz port płytki.

   ![Przycisk „Podłącz ESP32” na stronie](docs/images/polaczenie.png)

### Gdy coś nie działa

- **Nie widać portu:** spróbuj innego kabla i zainstaluj sterownik układu USB na płytce (CP210x lub CH340). W Linuksie użytkownik może potrzebować grupy `dialout`.
- **Wgrywanie zatrzymuje się na „Connecting...”:** przytrzymaj przycisk **BOOT** na płytce, aż zacznie się zapis.
- **Nuty grają same:** zmniejsz suwak **Próg dotyku ESP32** i skróć przewody.
- **Dotyk nie działa:** zwiększ próg powyżej wartości `RAW` odczytywanej przy dotknięciu, ale poniżej wartości bez dotyku.

## Elektrody i dynamika

| GPIO | Kanał ESP32 | Nuta |
| --- | --- | --- |
| 4 | T0 | C4 |
| 13 | T4 | D4 |
| 14 | T6 | E4 |
| 27 | T7 | F4 |
| 32 | T9 | G4 |
| 33 | T8 | A4 |

Firmware wysyła `RAW: v0, v1, v2, v3, v4, v5` oraz `T,0,1,0,0,0,0` z szybkością 115200 baud. Dla ESP32 V1 mniejszy odczyt oznacza większy sygnał dotyku. Poziom jest wyliczany jako `(próg - odczyt) / próg`, ograniczony do 0–1, z minimalną głośnością 8% po przekroczeniu progu. Domyślny próg 500 można zmienić suwakiem w aplikacji. To pomiar pojemności, nie skalibrowany pomiar siły nacisku.

Dotychczasowy firmware (200 ms) również działa. Wersja w tym repozytorium wysyła pomiary co 20 ms, aby zmniejszyć opóźnienie gry. Wgraj ją zgodnie z [instrukcją](docs/build-and-flash.md). Same ramki `T` działają ze stałą dynamiką 65%. Brak poprawnych ramek przez ponad 600 ms, rozłączenie USB lub utrata fokusu wycisza nuty. Po powrocie do okna kolejne pomiary ESP32 ponownie uruchamiają trzymane nuty.

## Weryfikacja i budowanie

```sh
npm test
npm run test:e2e
npm run build
```

Przed pierwszym testem przeglądarkowym zainstaluj Chromium: `npx playwright install chromium`. Wynik produkcyjny znajduje się w `dist/`.

Dokumentacja: [architektura](docs/architecture.md), [protokół](docs/serial-protocol.md), [sprzęt](docs/hardware.md), [rozwiązywanie problemów](docs/troubleshooting.md).
