/*
 * 		Mocha Match Server
 *
 * 	Dosya:
 * 		connector.ts
 *
 * 	Kodlama:
 * 		Burak (Nexor)
 *
 * 	Tarih:
 * 		02.01.2027, 16:51:21
 */

import { sql } from 'kysely';
import { db } from './db';
import { logger } from '../logger';
import { Server } from '../server';

export async function veritabaniBaglan()
{
    logger.info("Veritabanı bağlantısı kuruluyor...");
    try
    {
        await sql`select 1`.execute(db);
        logger.info("Veritabanı bağlantısı kuruldu.");
    }
    catch(error)
    {
        logger.error("Veritabanı bağlantısı kurulurken hata oluştu:", error);
        await Server.Kapat(1);
    }
}

export async function veritabaniKapat()
{
    logger.info("Veritabanı bağlantısı kapatılıyor...");
    try
    {
        await db.destroy();
        logger.info("Veritabanı bağlantısı kapatıldı.");
        return 0;
    }
    catch(error)
    {
        logger.error("Veritabanı bağlantısı kapatılırken hata oluştu:", error);
        return 1;
    }
}
