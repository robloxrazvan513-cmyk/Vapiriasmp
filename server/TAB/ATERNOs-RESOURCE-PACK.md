# VAPIRIA SMP - trimiterea Resource Pack-ului prin Aternos

Pack-ul este construit automat de workflow-ul GitHub Pages la fiecare deploy.

## URL public al pack-ului
Dupa ce workflow-ul **Deploy Vapiria SMP website and resource pack** termina cu Success, link-ul direct este:

`https://robloxrazvan513-cmyk.github.io/Vapiriasmp/resource-pack/Vapiria-Resource-Pack-1.21.11.zip`

## Configurare Aternos
1. Deschide Aternos si selecteaza serverul.
2. Intra la Options / Optiuni.
3. Gaseste setarea Resource Pack (sau Resource pack URL).
4. Pune URL-ul direct de mai sus.
5. Activeaza cererea/impunerea pack-ului daca optiunea este disponibila.
6. Salveaza si reporneste serverul.

Daca Aternos nu are campul Resource Pack in Options, verifica setarea corespunzatoare din `server.properties` sau foloseste metoda de upload oferita de interfata Aternos. Nu pune un link catre pagina GitHub a fisierului; trebuie URL direct catre ZIP.

## Ce trebuie sa fie pe client
Jucatorii trebuie sa accepte si sa incarce pack-ul. Pack-ul contine:
- `assets/vapiria/font/tiers.json`
- `assets/vapiria/textures/font/tiers/ht1.png` ... `ht6.png`
- `assets/vapiria/textures/font/tiers/lt1.png` ... `lt6.png`

## TAB
In `plugins/TAB/config.yml`:
```yaml
tablist-name-formatting:
  enabled: true
components:
  minimessage-support: true
```

Dupa setare:
```
/tab reload
/sk reload vapiria
```

Test din consola (jucatorul trebuie sa fie online si sa aiba pack-ul incarcat):
```
tab player NUME tabprefix "<font:vapiria:tiers></font> "
```

Daca testul arata un patrat, verifica daca jucatorul a incarcat pack-ul si daca workflow-ul Pages a terminat cu Success.

**Important:** Serverul nu citeste imaginile PNG ca sa le deseneze in TAB. Clientul Minecraft le citeste din Resource Pack; TAB doar trimite caracterul si fontul care trebuie afisat.
