import { createApp } from "../src/main";
import server from "../src/main";

let isReady = false;

export default async function handler(req: any, res: any) {
  if (!isReady) {
    await createApp();
    isReady = true;
  }
  server(req, res);
}
