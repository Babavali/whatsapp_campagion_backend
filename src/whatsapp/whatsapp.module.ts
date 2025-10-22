import { Logger, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { WhatsAppService } from './whatsapp.service';
import { WhatsAppController } from './whatsapp.controller';
import { MongoService } from './mongoService';
import { SecretManagerService } from './secretmanagerService';

@Module({
  imports: [ConfigModule],
  controllers: [ WhatsAppController ],
  exports: [ WhatsAppService ],
  providers: [ WhatsAppService, Logger, MongoService, SecretManagerService ]
})

export class WhatsAppModule { }
