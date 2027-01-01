/*
 * 		Mocha Match Server
 *
 * 	Dosya:
 * 		index.ts
 *
 * 	Kodlama:
 * 		Burak (Nexor)
 *
 * 	Tarih:
 * 		01.01.2027, 18:03:21
 */

import { SnowflakeId } from "@akashrajpurohit/snowflake-id";

const snowflake = SnowflakeId(
{
    // API sunucusu başka bir bilgisayarda çalışacaksa id üretiminin çakışmaması için
    // değer arttırılmalıdır
    workerId: 1,

    // Benzersiz ID hangi zamanda başlatılsın?
    // Bu tarih kısmı .env dosyasında saklanmalı
    // Şimdilik burada varsayılan olarak böyle tanımlıyorum
    epoch: new Date("2027-01-01").getTime(),
});

// Benzersiz ID'yi üretir
export const snowflakeUret = () => snowflake.generate();

// Çıktı: 228457183186944