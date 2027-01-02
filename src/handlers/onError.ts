/*
 * 		Mocha Match Server
 *
 * 	Dosya:
 * 		onError.ts
 *
 * 	Kodlama:
 * 		Burak (Nexor)
 *
 * 	Tarih:
 * 		02.01.2027, 15:59:47
 */

import type { ErrorHandler } from "hono";
import { logger } from "../core/logger";

export const errorHandler: ErrorHandler = (err, c) =>
{
    logger.error("Sunucu Hatası Oluştu:", err);
    return c.json({ message: "Sunucu hatası oluştu" }, 500);
};
