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
 * 		02.01.2027, 15:30:56
 */

//
// Claude AI ile oluşturulup düzenlenmiştir.
// Son Düzenleme: 02.01.2027, 15:47:10
//

import fs from "node:fs";
import path from "node:path";
import { finished } from "node:stream";

type LOG_SEVIYE = "DEBUG" | "INFO" | "WARN" | "ERROR" | "FATAL";

const LOG_RENK: Record<LOG_SEVIYE, string> = {
    DEBUG: "\x1b[90m",
    INFO: "\x1b[36m",
    WARN: "\x1b[33m",
    ERROR: "\x1b[31m",
    FATAL: "\x1b[41m\x1b[97m",
};

const RENK_RESET = "\x1b[0m";

// Tüm log klasörlerinin ana dizini
const LOG_DIZIN = path.resolve(process.cwd(), "logs");

// Her seviye için açık olan akış ve ait olduğu tarih
const akislar = new Map<LOG_SEVIYE, { tarih: string; stream: fs.WriteStream }>();

// Kapatılması henüz tamamlanmamış akışlar
const kapananlar = new Set<Promise<void>>();

// Akışı kapatır; tamamlanma sözünü bitene kadar saklar
function akisKapat(stream: fs.WriteStream): void
{
    const soz = new Promise<void>((resolve) => {
        finished(stream, () => {
            kapananlar.delete(soz);
            resolve();
        });
    });

    kapananlar.add(soz);
    stream.end();
}

// logs/<tarih>/<seviye>.log dosyasının akışını döndürür
function logStream(tarih: string, seviye: LOG_SEVIYE): fs.WriteStream | undefined
{
    const mevcut = akislar.get(seviye);

    if (mevcut && mevcut.tarih === tarih && !mevcut.stream.destroyed && !mevcut.stream.writableEnded) {
        return mevcut.stream;
    }

    // Gün değiştiyse eski dosyayı kapat
    if (mevcut) {
        akisKapat(mevcut.stream);
        akislar.delete(seviye);
    }

    try {
        const klasor = path.join(LOG_DIZIN, tarih);
        fs.mkdirSync(klasor, { recursive: true });

        const stream = fs.createWriteStream(path.join(klasor, `${seviye.toLowerCase()}.log`), {
            flags: "a",
            encoding: "utf8",
        });

        stream.on("error", (err) => {
            console.error("Log dosyasına veri yazılamadı:", err);
            if (akislar.get(seviye)?.stream === stream) akislar.delete(seviye);
        });

        akislar.set(seviye, { tarih, stream });
        return stream;
    } catch (err) {
        console.error("Log dosyası hazırlanamadı:", err);
        return undefined;
    }
}

// Tüm akışları kapatır ve logların diske yazılmasını bekler
export async function logKapat(): Promise<void>
{
    for (const { stream } of akislar.values()) akisKapat(stream);
    akislar.clear();

    await Promise.all(kapananlar);
}

function pad(n: number): string
{
    return String(n).padStart(2, "0");
}

// Yerel saate göre tarih ve saat
function timeStamp(d: Date)
{
    const date = `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
    const time = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

    return { date, full: `${date} ${time}` };
}

// Nesneleri JSON'a uygun hale getirir
function normalize(obj: unknown, aktif: WeakSet<object>): unknown
{
    if (obj === undefined) return "[undefined]";
    if (typeof obj === "bigint") return `${obj}n`;
    if (typeof obj === "symbol") return obj.toString();
    if (typeof obj === "function") return `[Function: ${obj.name || "anonymous"}]`;
    if (typeof obj === "number" && !Number.isFinite(obj)) return String(obj);
    if (obj === null || typeof obj !== "object") return obj;
    if (aktif.has(obj)) return "[Circular Reference]";

    if (obj instanceof Date) {
        return Number.isNaN(obj.getTime()) ? "Invalid Date" : obj.toISOString();
    }

    aktif.add(obj);

    try {
        if (obj instanceof Error) {
            const error: Record<string, unknown> = Object.assign(Object.create(null), {
                name: obj.name,
                message: obj.message,
                // stack: obj.stack?.split("\n").map(line => line.trim()),
            });

            for (const key of Object.keys(obj)) {
                error[key] = normalize((obj as any)[key], aktif);
            }

            if ("cause" in obj && !("cause" in error)) {
                error.cause = normalize(obj.cause, aktif);
            }

            return error;
        }

        if (Buffer.isBuffer(obj)) return normalize(obj.toJSON(), aktif);

        if (obj instanceof Map) {
            return {
                type: "Map",
                entries: Array.from(obj.entries(), ([key, value]) => [
                    normalize(key, aktif),
                    normalize(value, aktif),
                ]),
            };
        }

        if (obj instanceof Set) {
            return { type: "Set", values: Array.from(obj, value => normalize(value, aktif)) };
        }

        const toJSON = (obj as { toJSON?: unknown }).toJSON;

        if (typeof toJSON === "function") {
            const sonuc: unknown = toJSON.call(obj);
            // Kendisini döndürürse aşağıdaki alan kopyalamaya devam et
            if (sonuc !== obj) return normalize(sonuc, aktif);
        }

        if (Array.isArray(obj)) return obj.map(value => normalize(value, aktif));

        const result: Record<string, unknown> = Object.create(null);

        for (const key of Object.keys(obj)) {
            result[key] = normalize((obj as Record<string, unknown>)[key], aktif);
        }

        return result;
    } finally {
        aktif.delete(obj);
    }
}

function safeStringify(obj: unknown): string
{
    try {
        return JSON.stringify(normalize(obj, new WeakSet<object>()), null, 4) ?? "undefined";
    } catch (err) {
        console.error("JSON serileştirme hatası:", err);
        return "[serileştirilemedi]";
    }
}

// Metni verilen genişlikte ortalar
function ortala(metin: string, genislik: number = 8): string
{
    const toplam = Math.max(0, genislik - metin.length);
    const sol = Math.ceil(toplam / 2);

    return " ".repeat(sol) + metin + " ".repeat(toplam - sol);
}

export class LoggerClass
{
    newLine()
    {
        console.log("");
    }

    debug(...args: unknown[])
    {
        this.write("DEBUG", args);
    }

    info(...args: unknown[])
    {
        this.write("INFO", args);
    }

    warn(...args: unknown[])
    {
        this.write("WARN", args);
    }

    error(...args: unknown[])
    {
        this.write("ERROR", args);
    }

    fatal(...args: unknown[])
    {
        this.write("FATAL", args);
    }

    private write(seviye: LOG_SEVIYE, args: unknown[])
    {
        const { date, full } = timeStamp(new Date());
        const etiket = `[${ortala(seviye)}]`;
        const mesaj = args.map(arg => typeof arg === "string" ? arg : safeStringify(arg)).join(" ");

        // Dosyaya yaz
        logStream(date, seviye)?.write(`[${full}] ${etiket} ${mesaj}\n`);

        // Konsola yaz
        console.log(`[${full}] ${LOG_RENK[seviye]}${etiket}${RENK_RESET} ${mesaj}`);
    }
}

export const logger = new LoggerClass();
