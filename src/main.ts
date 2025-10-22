import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';

async function bootstrap() {
  try {
    console.log('Starting application...');
    const app = await NestFactory.create(AppModule);
    // console.log('Application created successfully');
    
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
    
    // console.log(`Microservice is listening on Port 8008`);
    await app.listen(8008);
    console.log('Application started successfully on port 8008');
  } catch (error) {
    console.error('Failed to start application:', error);
    process.exit(1);
  }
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
