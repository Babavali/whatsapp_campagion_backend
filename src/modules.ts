import config from './config';
import { Logger } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule, MongooseModuleAsyncOptions } from '@nestjs/mongoose';

import { WhatsAppModule } from './whatsapp/whatsapp.module';

// Add All Modules for Main and Worker
export const modules = [
  ConfigModule.forRoot({
    load: [config],
    isGlobal: true,
    cache: true,
  }),
  MongooseModule.forRootAsync({
    useFactory: () => {
      return {
        connectionFactory: (connection) => {
          connection.plugin(require('mongoose-delete'));
          return connection;
        },
        uri: 'mongodb://db.aairavx.com/whatsapp_campaign'
      } as MongooseModuleAsyncOptions
    }
  }),
  Logger,
  WhatsAppModule
];
