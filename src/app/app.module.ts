import { Logger, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { modules } from 'src/modules';
import { AppService } from './app.service';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ...modules
  ],
  controllers: [ AppController ],
  providers: [
    AppService,
    Logger
  ],
})
export class AppModule {}
