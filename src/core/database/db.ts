/*
 * 		Mocha Match Server
 *
 * 	Dosya:
 * 		db.ts
 *
 * 	Kodlama:
 * 		Burak (Nexor)
 *
 * 	Tarih:
 * 		02.01.2027, 16:49:42
 */

import { createPool } from 'mysql2';
import { Kysely, MysqlDialect } from 'kysely';
import type { Database } from './database';

if(!process.env.MARIA_DB_HOST) {
    throw new Error('ENV dosyasında MARIA_DB_HOST yapılandırması bulunmuyor.');
}

if(!process.env.MARIA_DB_USER) {
    throw new Error('ENV dosyasında MARIA_DB_USER yapılandırması bulunmuyor.');
}

if(!process.env.MARIA_DB_PASS) {
    throw new Error('ENV dosyasında MARIA_DB_PASS yapılandırması bulunmuyor.');
}

if(!process.env.MARIA_DB_NAME) {
    throw new Error('ENV dosyasında MARIA_DB_NAME yapılandırması bulunmuyor.');
}

const pool = createPool(
{
    // Bağlanılacak veritabanı sunucu adresi
    host: process.env.MARIA_DB_HOST,

    // Veritabanı kullanıcı adı
    user: process.env.MARIA_DB_USER,

    // Veritabanı şifresi
    password: process.env.MARIA_DB_PASS,

    // Bağlanılacak veritabanı
    database: process.env.MARIA_DB_NAME,

    // Toplam bağlantı limiti
    connectionLimit: 10,

    // UTC + 0 saat dilimi
    timezone: 'Z',

    // Veritabanı bağlantısına düzenli ping atar ve boşta kapanmasını engeller
    enableKeepAlive: true,

    // İlk pingi 10 saniye sonra atar
    keepAliveInitialDelay: 10000,
});

pool.on('connection', (baglanti) =>
{
    // Havuzdan her yeni bağlantı açıldığında sunucu oturumunu UTC+0 yap
    baglanti.query("SET time_zone = '+00:00'");
});

const dialect = new MysqlDialect({ pool });
export const db = new Kysely<Database>({ dialect });
