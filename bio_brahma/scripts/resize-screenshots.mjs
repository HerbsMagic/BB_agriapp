import sharp from "sharp";
import path from "path";

async function resizeScreenshots() {
  const narrowPath = path.join(process.cwd(), "public/screenshots/narrow.png");
  const widePath = path.join(process.cwd(), "public/screenshots/wide.png");
  
  await sharp(narrowPath)
    .resize(1080, 1920, { fit: 'cover' })
    .png()
    .toFile(path.join(process.cwd(), "public/screenshots/narrow-1080x1920.png"));
    
  await sharp(widePath)
    .resize(1920, 1080, { fit: 'cover' })
    .png()
    .toFile(path.join(process.cwd(), "public/screenshots/wide-1920x1080.png"));
    
  console.log("Screenshots resized.");
}

resizeScreenshots();
