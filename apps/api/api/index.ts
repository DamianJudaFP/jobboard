import { createApp } from "../dist/main";
import server from "../dist/main";

let isReady = false;

export default async function handler(req: any, res: any) {
  if (!isReady) {
    await createApp();
    isReady = true;
  }
  server(req, res);
}
