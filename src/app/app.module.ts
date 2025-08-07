import { Logger, Module } from '@nestjs/common';

import { modules } from 'src/modules';
import { AppService } from './app.service';
import { AppController } from './app.controller';

@Module({
  imports: [...modules],
  controllers: [ AppController ],
  providers: [
    AppService,
    Logger
  ],
})
export class AppModule {}
