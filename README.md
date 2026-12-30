# Calendário 2027 - Autódromo de Interlagos (Pista Oficial)

Repositório com os dados estruturados do calendário oficial da pista do Autódromo de Interlagos para o ano de 2027.

## Estrutura do Repositório

- `data/eventos-2027.json` - Lista completa de eventos em formato JSON.
- `scripts/gerar_ics.py` - Script Python para gerar o arquivo `.ics` compatível com Google Agenda, Apple Calendar e Outlook.
- `calendar/interlagos-2027.ics` - Arquivo de agenda gerado pelo script.

## Como gerar o arquivo .ics

Com Python 3 instalado, execute na raiz do repositório:

```bash
python scripts/gerar_ics.py
