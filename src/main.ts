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

const baslat = async () =>
{
    await Server.Baslat();
}

baslat();
