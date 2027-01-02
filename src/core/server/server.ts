/*
 * 		Mocha Match Server
 *
 * 	Dosya:
 * 		server.ts
 *
 * 	Kodlama:
 * 		Burak (Nexor)
 *
 * 	Tarih:
 * 		02.01.2027, 15:58:47
 */

import { app } from "./hono";
import { logger, logKapat } from "../logger";
import { veritabaniKapat } from "../database";
import { serve, type ServerType } from "@hono/node-server";

class _Server
{
    // Sunucu kapatma ayarları
    private zorlaKapatmaSuresi = 10 * 1000;
    private sunucuKapatiliyor = false;

    // Sunucu
    private sunucu: ServerType | null = null;

    // Çıkış kodu
    private sunucuCikisKodu = 0;

    constructor()
    {
        process.on("uncaughtException", (error) =>
        {
            logger.fatal("Yakalanmamış hata tespit edildi:", error);
            this.Kapat(1);
        });

        process.on("unhandledRejection", (reason) =>
        {
            const error = reason instanceof Error ? reason : new Error(String(reason));
            logger.fatal("Yakalanmamış Promise hatası:", error);
            this.Kapat(1);
        });

        process.on("SIGINT", () =>
        {
            logger.info("SIGINT alındı.");
            this.Kapat(0);
        });

        process.on("SIGTERM", () =>
        {
            logger.info("SIGTERM alındı.");
            this.Kapat(0);
        });
    }

    public async Baslat()
    {
        this.sunucu = serve({ fetch: app.fetch, port: parseInt(process.env.PORT || "3010") },
            (info) => logger.info(`Mocha Match API http://127.0.0.1:${info.port} adresinde çalışıyor.`)
        );
    }

    public async Kapat(cikis_kodu: number)
    {
        // process.exit(0) :: Uygulama başarıyla kapatıldı
        // process.exit(1) :: Uygulama hata ile kapatıldı

        // Hata kodunu sakla; sonradan gelen normal (0) çağrılar bunu sıfırlamaz
        if(cikis_kodu !== 0) this.sunucuCikisKodu = cikis_kodu;

        // Kapatma durumu aktifse bu fonksiyonun alt kısımlarını çalıştırma
        if(this.sunucuKapatiliyor) return;
        this.sunucuKapatiliyor = true;

        // Eğer kapanma işlemi gerçekleşmezse sunucuyu zorla kapat
        setTimeout(() => process.exit(this.sunucuCikisKodu || 1), this.zorlaKapatmaSuresi).unref();

        // Hata yakalama ile gerekli işlemleri kapat
        try
        {
            // Sunucuyu kapat
            await new Promise<void>((coz) =>
            {
                // Sunucu hiç açılmadıysa beklemeye gerek yok
                if (!this.sunucu)
                {
                    coz();
                    return;
                }

                // Kapanma bitince Promise çözülür
                this.sunucu.close(() => coz());
            });

            // Veritabanı bağlantısını kapat
            const dbCikis = await veritabaniKapat();
            this.sunucuCikisKodu ||= dbCikis;

            // Loglamayı durdur
            await logKapat();
        }
        catch(error)
        {
            // Daha önce kaydedilmiş bir hata kodu varsa koru
            this.sunucuCikisKodu ||= 1;
            console.error("Kapanış sırasında hata oluştu:", error);
        }
        finally
        {
            process.exit(this.sunucuCikisKodu);
        }
    }
}

export const Server = new _Server();
