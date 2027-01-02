/*
 * 		Mocha Match Server
 *
 * 	Dosya:
 * 		notFound.ts
 *
 * 	Kodlama:
 * 		Burak (Nexor)
 *
 * 	Tarih:
 * 		02.01.2027, 15:59:46
 */

import type { Context, NotFoundHandler } from "hono";

export const notFoundHandler: NotFoundHandler = (c: Context) => {
    return c.json({ message: "Sayfa bulunamadı." }, 404);
};
