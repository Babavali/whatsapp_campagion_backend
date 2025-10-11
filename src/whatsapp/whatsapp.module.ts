import { Logger, Module } from '@nestjs/common';
import { WhatsAppService } from './whatsapp.service';
import { WhatsAppController } from './whatsapp.controller';

@Module({
  controllers: [ WhatsAppController ],
  exports: [ WhatsAppService ],
  providers: [ WhatsAppService, Logger ]
})

export class WhatsAppModule { }
