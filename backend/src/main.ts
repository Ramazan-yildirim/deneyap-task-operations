import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AppModule } from "./app.module";
import { HttpExceptionFilter } from "./common/filters/http-exception.filter";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());

  // CORS'a gerek yok: tarayıcı sadece Next.js origin'ine konuşur, Next.js BFF proxy'si
  // sunucu tarafında backend'e istek yapar. Yalnızca o proxy origin'ine izin veriyoruz.
  const configService = app.get(ConfigService);
  app.enableCors({
    origin: configService.get<string>("FRONTEND_URL") ?? "http://localhost:3000",
    credentials: true,
  });

  const port = configService.get<string>("PORT") ?? 3001;
  await app.listen(port);
   
  console.log(`Backend http://localhost:${port} üzerinde çalışıyor.`);
}

bootstrap();
