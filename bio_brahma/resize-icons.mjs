import sharp from "sharp";
import fs from "fs";
import path from "path";

const iconDir = path.join(process.cwd(), "public/icons");

async function resizeIcons() {
  const sourceImage = path.join(iconDir, "icon-512x512.png");
  
  // Backup the source if it is not really a png but has png extension.
  const tempSource = path.join(iconDir, "temp-source.jpg");
  if (fs.existsSync(sourceImage)) {
     fs.copyFileSync(sourceImage, tempSource);
  } else {
     console.log("Source image not found");
     return;
  }

  try {
    await sharp(tempSource)
      .resize(192, 192)
      .png()
      .toFile(path.join(iconDir, "icon-192x192.png"));
      
    await sharp(tempSource)
      .resize(512, 512)
      .png()
      .toFile(path.join(iconDir, "icon-512x512.png"));
      
    console.log("Icons resized and converted to PNG successfully.");
  } catch (err) {
    console.error("Error resizing icons:", err);
  } finally {
    if (fs.existsSync(tempSource)) {
        fs.unlinkSync(tempSource);
    }
  }
}

resizeIcons();
