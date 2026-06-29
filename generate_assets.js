const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const tempLogoPath = path.join(__dirname, 'assets', 'image.png');

const resDir = path.join(__dirname, 'android', 'app', 'src', 'main', 'res');

const sizes = {
  mdpi: 48,
  hdpi: 72,
  xhdpi: 96,
  xxhdpi: 144,
  xxxhdpi: 192
};

async function generate() {
  try {
    console.log('Using local logo from assets...');

    // Create app icons
    for (const [density, size] of Object.entries(sizes)) {
      const dir = path.join(resDir, `mipmap-${density}`);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

      // Resize logo to 80% of target size
      const logoSize = Math.floor(size * 0.8);
      const resizedLogo = await sharp(tempLogoPath)
        .resize({ width: logoSize, height: logoSize, fit: 'contain' })
        .toBuffer();

      // Composite onto a white background and flatten to ensure no transparency
      const iconBuffer = await sharp({
        create: {
          width: size,
          height: size,
          channels: 3,
          background: { r: 255, g: 255, b: 255 }
        }
      })
      .composite([{ input: resizedLogo, gravity: 'center' }])
      .png()
      .toBuffer();

      await fs.promises.writeFile(path.join(dir, 'ic_launcher.png'), iconBuffer);
      await fs.promises.writeFile(path.join(dir, 'ic_launcher_round.png'), iconBuffer);
      console.log(`Generated mipmap-${density}`);
    }

    // Create Splash Screen Logo
    const drawableDir = path.join(resDir, 'drawable');
    if (!fs.existsSync(drawableDir)) fs.mkdirSync(drawableDir, { recursive: true });

    // Scale splash logo to a reasonable width (e.g. 400px width)
    const splashBuffer = await sharp(tempLogoPath)
      .resize({ width: 400, fit: 'contain' })
      .png()
      .toBuffer();

    await fs.promises.writeFile(path.join(drawableDir, 'splash_logo.png'), splashBuffer);
    console.log('Generated splash_logo.png');

    console.log('Done.');
  } catch (err) {
    console.error(err);
  }
}

generate();
