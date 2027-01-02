/*
 * 		Mocha Match Server
 *
 * 	Dosya:
 * 		hono.ts
 *
 * 	Kodlama:
 * 		Burak (Nexor)
 *
 * 	Tarih:
 * 		02.01.2027, 15:58:36
 */

import { Hono } from "hono";
import { serveStatic } from "@hono/node-server/serve-static";
import { notFoundHandler, errorHandler } from "../../handlers";

// Hono yapılandırması
export const app = new Hono();

// Hata yakalama
app.notFound(notFoundHandler);
app.onError(errorHandler);

// Statik dosyalar
app.use("/assets/*", serveStatic({ root: "./public" }));

// Ana endpoint
app.get("/", (c) => c.json({ success: true, message: "Mocha Match API çalışıyor." }, 200));
