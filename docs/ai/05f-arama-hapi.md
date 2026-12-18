# Görev 5f — Küçük arama hapının taşması

`AppHeader.vue`: arama sayfasında tablet genişliğinde sağdaki menü düğmesi ekrandan taşıyor. Arama hapındaki (`v-else-if="showSearchModule"`) `truncate` çalışmıyor, çünkü hap ve içindeki düğmeler `min-w-0` olmadığı için küçülemiyor.

- Hap ve metin düğmeleri küçülebilsin; uzun metin `…` ile kısalsın. Simge ve arama yuvarlağı küçülmesin (`shrink-0`). Metinler ayrı `span`'de kısaltılsın.
- Sağdaki düğme grubu küçülmesin; gerekirse "Ev Sahipliği Yapın" arama hapı varken yalnızca `xl` ve üstünde görünsün.
- 768, 820, 1024, 1280 px'te hem varsayılan metinlerle hem uzun sorguyla (Kapadokya, 28 Oca – 4 Şub, "4 misafir, 2 bebek, 1 evcil hayvan") yatay taşma olmamalı.

Yalnızca `AppHeader.vue` değişsin. Son mesaj en çok 3 satır.
