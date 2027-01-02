/*
 * 		Mocha Match Server
 *
 * 	Dosya:
 * 		main.ts
 *
 * 	Kodlama:
 * 		Burak (Nexor)
 *
 * 	Tarih:
 * 		01.01.2027, 17:18:43
 */

import { Server } from "./core/server";
import { veritabaniBaglan } from "./core/database";

const baslat = async () =>
{
    // Sunucu başlatılırken ilk veritaban bağlantısını kontrol et
    await veritabaniBaglan();

    // Veritabanı bağlantısı başarılı ise sunucuyu başlat
    await Server.Baslat();
}

baslat();
