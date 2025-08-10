import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // swagger options
  const options = new DocumentBuilder()
    .setTitle('Panda customer api')
    .setDescription('The Panda customer API')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, options);
  SwaggerModule.setup('api-docs', app, document);

  await app.listen(process.env.API_PORT, () => {
    console.log(
      `API: http://${process.env.API_ADDRESS}:${process.env.API_PORT}`,
    );
  });
}

bootstrap();
