import sharp from "sharp";
import path from "path";

async function getSizes() {
  const narrowPath = path.join(process.cwd(), "public/screenshots/narrow.png");
  const widePath = path.join(process.cwd(), "public/screenshots/wide.png");
  
  const narrowMeta = await sharp(narrowPath).metadata();
  const wideMeta = await sharp(widePath).metadata();
  
  console.log(`Narrow: ${narrowMeta.width}x${narrowMeta.height}`);
  console.log(`Wide: ${wideMeta.width}x${wideMeta.height}`);
}

getSizes();
