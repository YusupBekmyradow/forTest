import { Injectable } from '@nestjs/common';
import sharp from 'sharp';
import { join } from 'path';
import * as fs from 'fs/promises';

@Injectable()
export class ImageService {
    private readonly uploadPath = join(process.cwd(), 'uploads');

    async saveAsWebp(file: Express.Multer.File, folder: string): Promise<string> {
        const fileName = `${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
        const fullFolderPath = join(this.uploadPath, folder);

        await fs.mkdir(fullFolderPath, { recursive: true });

        await sharp(file.buffer)
            .resize(1200, 1200, {
                fit: 'inside',           
                withoutEnlargement: true 
            })
            .webp({ quality: 80 })
            .toFile(join(fullFolderPath, fileName));

        return join(folder, fileName).replace(/\\/g, '/');
    }

    async deleteFile(filePath: string) {
        if (!filePath) return;
        try {
            await fs.unlink(join(this.uploadPath, filePath));
        } catch (e) {
            console.warn(`File not found: ${filePath}`);
        }
    }
}