"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const nestjs_pino_1 = require("nestjs-pino");
const path_1 = require("path");
const app_module_1 = require("./app.module");
async function bootstrap() {
    process.env.TZ = process.env.TZ ?? 'America/Bogota';
    console.info('Bootstrapping SENA backend...');
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        cors: true,
        bufferLogs: true,
    });
    app.useLogger(app.get(nestjs_pino_1.Logger));
    app.useGlobalInterceptors(new nestjs_pino_1.LoggerErrorInterceptor());
    app.setGlobalPrefix('api');
    app.useStaticAssets((0, path_1.join)(process.cwd(), 'uploads'), {
        prefix: '/uploads',
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    app.enableShutdownHooks();
    const port = Number(process.env.PORT ?? 3000);
    await app.listen(port);
    console.info(`server running on:  ${await app.getUrl()}`);
}
void bootstrap();
//# sourceMappingURL=main.js.map