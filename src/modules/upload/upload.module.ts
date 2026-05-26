import { Global, Module } from "@nestjs/common";
import { MulterModule } from "@nestjs/platform-express";
import { ImageService } from "./image.service";
import { memoryStorage } from 'multer';

@Global()
@Module({
    imports: [
        MulterModule.register({
            storage: memoryStorage(),
        }),
    ],
    providers: [ImageService],
    exports: [ImageService, MulterModule]
})
export class UploadModule {}