# VAPIRIA SMP - instalare TAB (romana)

## 1. Cerinte
- Paper/Purpur
- Pluginul TAB de la NEZNAMY
- Resource Pack Vapiria HT/LT activat de fiecare jucator

## 2. Configurare
Deschide `plugins/TAB/config.yml`. Copiaza sectiunile din acest fisier in configuratia existenta:
`server/TAB/vapiria-tab-config-fragment.yml`

Nu sterge restul configuratiei TAB. Daca ai deja una dintre sectiuni, modifica doar valorile indicate, fara sa dublezi cheia YAML.

## 3. Test pentru HT1
Din consola serverului executa:
```
tab player Razvan72e tabprefix "<font:vapiria:tiers></font> "
tab reload
```
Inlocuieste `Razvan72e` cu numele exact al jucatorului conectat.

## 4. Codurile iconitelor
- HT1: ``
- HT2: ``
- HT3: ``
- HT4: ``
- HT5: ``
- HT6: ``
- LT1: ``
- LT2: ``
- LT3: ``
- LT4: ``
- LT5: ``
- LT6: ``

Daca testul afiseaza un patrat sau caracter necunoscut, verifica daca Resource Pack-ul reparat este activ si contine `assets/vapiria/font/tiers.json` plus imaginile din `assets/vapiria/textures/font/tiers/`.

Dupa ce testul manual functioneaza, Skript-ul `/ht` poate seta acelasi prefix automat. Aceasta configuratie TAB nu sincronizeaza singura tier-urile din site.
