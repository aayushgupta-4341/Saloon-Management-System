// "npm run dev" aur "npm run build" se pehle apne aap chalta hai.
// Sirf wahi photo download hoti hai jo folder me nahi hai, isliye aapki apni photo safe rehti hai.
import fs from "node:fs";
import { total, onlineUrl } from "../src/imageLinks.js";

const folder = new URL("../public/images/", import.meta.url);
fs.mkdirSync(folder, { recursive: true });

async function download(number) {
  const file = new URL(`image${number}.jpg`, folder);
  if (fs.existsSync(file)) return;
  try {
    const res = await fetch(onlineUrl(number), { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error("status " + res.status);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    console.log(`Downloaded image${number}.jpg`);
  } catch (error) {
    console.log(`image${number}.jpg download nahi hui (${error.message}). Website online link use karegi.`);
  }
}

// 8 photos ek saath
for (let start = 1; start <= total; start += 8) {
  const group = [];
  for (let n = start; n < start + 8 && n <= total; n++) group.push(download(n));
  await Promise.all(group);
}
