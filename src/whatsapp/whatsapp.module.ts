import { HttpModule } from '@nestjs/axios';
import { Logger, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { WhatsAppService } from './whatsapp.service';
import { WhatsAppController } from './whatsapp.controller';
import { WhatsAppLog, WhatsAppLogSchema } from './schema/whatsapp.schema';

@Module({
  imports: [ 
    HttpModule,
    MongooseModule.forFeature([{ name: WhatsAppLog.name, schema: WhatsAppLogSchema }])
  ],
  controllers: [ WhatsAppController ],
  exports: [ WhatsAppService ],
  providers: [ WhatsAppService, Logger ]
})

export class WhatsAppModule { }
