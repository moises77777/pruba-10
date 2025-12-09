import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: true,
    credentials: false,
  });

  await app.listen(4000, '0.0.0.0');
  console.log(`API Empleados corriendo en: http://localhost:4000 (accesible desde la red como http://<TU_IP>:4000)`);
}
bootstrap();
