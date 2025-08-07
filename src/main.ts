import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  console.log(`Microservice is listening on Port 8008`);
  await app.listen(8008);
}
bootstrap();

process.on('unhandledRejection', (err) => {
  if (process.env.ENV !== 'prod') {
    console.log(
      '[UNHANDLED EXCEPTION] This is not desirable, make sure all exceptons are handled and a standard error response is sent to api caller',
    );
    throw err;
  } else {
    console.log('[ALERT][FATAL][UNHANDLED EXCEPTION]', err);
  }
});
