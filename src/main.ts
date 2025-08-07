import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  
  // Enable CORS with comprehensive configuration
  app.enableCors({
    origin: true, // Allow all origins for now
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type', 
      'Authorization', 
      'Accept', 
      'Origin', 
      'X-Requested-With',
      'Access-Control-Allow-Origin',
      'Access-Control-Allow-Headers',
      'Access-Control-Allow-Methods'
    ],
    credentials: true,
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });
  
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
