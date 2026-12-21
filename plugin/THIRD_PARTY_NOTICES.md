# Data acknowledgements

The country/language selector includes offline data derived from:

- Unicode CLDR (`cldr-core`): territory language population data. Copyright Unicode, Inc. and contributors; license in [assets/licenses/cldr-core.txt](assets/licenses/cldr-core.txt).
- `i18n-iso-countries`: country codes and name aliases; license in [assets/licenses/i18n-iso-countries.txt](assets/licenses/i18n-iso-countries.txt).
- `flag-icons`: country and territory flags; license in [assets/licenses/flag-icons.txt](assets/licenses/flag-icons.txt).

Generated data versions are recorded in `src/shared/markets-data.json`. Region labels and language display names are generated with Node.js Intl (ICU).

The catalog follows the installed country-code dataset, including its XK entry. CLDR language population information is not a declaration that each listed language is official. An explicit English “通用” option is added where English is absent from that territory's CLDR language data.
