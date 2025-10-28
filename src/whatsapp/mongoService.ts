import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as mongoose from 'mongoose';
import { Connection } from 'mongoose';
import { SecretManagerService } from './secretmanagerService';

@Injectable()
export class MongoService {
    private mongoConnection?: Connection;
    private readonly logger = new Logger(MongoService.name);
    private connectionPromise?: Promise<Connection>;

    constructor(
        private readonly secretManagerService: SecretManagerService,
        private readonly configService: ConfigService
    ) { }

    async getConnection(): Promise<Connection> {
        if (this.mongoConnection && this.mongoConnection.readyState === 1) {
            return this.mongoConnection;
        }

        if (this.connectionPromise) {
            return this.connectionPromise;
        }

        this.connectionPromise = this.establishConnection();
        return this.connectionPromise;
    }

    private async establishConnection(): Promise<Connection> {
        try {
            // Try to get secrets, but fallback to direct connection if AWS fails
            let mongoUrl;
            try {
                // const secret = await this.secretManagerService.getSecrectKey();
                const environment = this.configService.get<string>('ENVIRONMENT')?.toLowerCase();
                const env = environment ? environment.charAt(0).toUpperCase() + environment.slice(1).toLowerCase() : undefined;
                
                if (this.configService.get<string>('SSH_TUNNEL') === 'true') {
                    const tunnel = await this.secretManagerService.sshTunnel();
                    // console.log(`SSH tunnel established on ${tunnel.localHost}:${tunnel.localPort}`)
                    mongoUrl = `mongodb://admin:Aairavx%40142804@${tunnel.localHost}:${tunnel.localPort}/whatsapp_campaign?authSource=admin`;
                    // console.log('Mongo URL with SSH Tunnel:', mongoUrl);
                } else {
                    const domain = 'avx.prod-db.aairavx.com'
                    mongoUrl = `mongodb://admin:Aairavx%40142804@${domain}/whatsapp_campaign?authSource=admin`;
                }
            } catch (awsError) {
                this.logger.warn('AWS Secrets Manager failed, using fallback connection');
            }

            await mongoose.connect(mongoUrl, { connectTimeoutMS: 10000 });
            this.mongoConnection = mongoose.connection;
            this.logger.log('MongoDB connection established successfully');
            return this.mongoConnection;
        } catch (error) {
            this.logger.error('Failed to connect to MongoDB:', error);
            this.connectionPromise = undefined;
            throw error;
        }
    }
}