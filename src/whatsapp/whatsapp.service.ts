import { Model } from 'mongoose';
import { lastValueFrom, map } from 'rxjs';
import { HttpService } from '@nestjs/axios';
import { InjectModel } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { Injectable, Logger } from '@nestjs/common';

import { GUPSHUP_URL, WATI_URL, WATI_TOKEN } from '../constant';
import { WhatsAppBody, CreateWhatsAppLog } from './schema/whatsapp.dto';
import { WhatsAppLog, WhatsAppLogDocument } from './schema/whatsapp.schema';
import { MongoClient } from 'mongodb';
import axios from 'axios';
import { count } from 'console';

@Injectable()
export class WhatsAppService {
  private readonly logger: Logger = new Logger(WhatsAppService.name);

  constructor(
    @InjectModel(WhatsAppLog.name) private whatsAppLogModel: Model<WhatsAppLogDocument>,
    private httpService: HttpService,
    private configService: ConfigService
  ) { }

  async sendWhatsAppNotificationThroughGupshup(mobileNo: Number, msgId: String, data: WhatsAppBody): Promise<any> {
    this.logger.log('Send WhatsApp Notification');

    const result = await this.candidateReachability(mobileNo);
    if (result.response.status === 'success') {
      await this.create({ status: 'REACHABLE', messageId: msgId, mobileNo: Number(mobileNo) });

      const params = {
        ...this.configService.get('gupshup'),
        ...data,
        method: this.configService.get('gupshup.method.sendMessage'),
        send_to: mobileNo,
        msgId,
      };

      const notification = (
        await lastValueFrom(
          this.httpService.get(GUPSHUP_URL, { params }).pipe(
            map(resp => resp.data)
          )
        )
      );

      if (notification.response && notification.response.status === 'success') {
        await this.create({ status: 'SENT', messageId: msgId, mobileNo: Number(mobileNo) });
      }

      return notification;
    } else {
      return (await this.create({ status: 'NOT_REACHABLE', messageId: msgId, mobileNo: Number(mobileNo) }));
    }
  }

  async candidateReachability(mobileNo: Number) {
    const params = {
      ...this.configService.get('gupshup'),
      method: this.configService.get('gupshup.method.optIn'),
      phone_number: mobileNo
    }

    return (
      await lastValueFrom(
        this.httpService.get(GUPSHUP_URL, { params }).pipe(
          map(resp => resp.data)
        )
      )
    );
  }

  async create(dto: CreateWhatsAppLog): Promise<any> {
    const createdLog = new this.whatsAppLogModel(dto);
    return createdLog.save();
  }

  async sendWhatsAppNotificationThroughWATI(
    mobileNo: String,
    params: {
      template_name: String,
      broadcast_name: String,
      parameters: Array<{ name: String, value: String } | []>
    },
    type?, id?): Promise<any> {
    const notification = (
      await lastValueFrom(
        this.httpService.post(
          `${WATI_URL}/sendTemplateMessage?whatsappNumber=91${mobileNo}`,
          params,
          {
            headers: {
              "Content-Type": 'application/json; charset=utf-8',
              "Authorization": `Bearer ${WATI_TOKEN}`
            }
          }
        ).pipe(
          map(resp => resp.data)
        )
      )
    );

    if (notification.result === true) {
      if (type === "OTP") {
        this.create({ status: 'SENT', messageId: notification.contact.id, mobileNo: Number(mobileNo), type: 'OTP', provider: 'WATI', otp: id })
      } else if (type === "Campaign") {
        this.create({ status: 'SENT', messageId: notification.contact.id, mobileNo: Number(mobileNo), type: 'Campaign', provider: 'WATI', campaignId: id })
      } else {
        this.create({ status: 'SENT', messageId: notification.contact.id, mobileNo: Number(mobileNo), provider: 'WATI' })
      }
    } else {
      this.create({ status: 'FAILED', mobileNo: Number(mobileNo) })
    }

    return notification;
  }

  async getWhatsAppTempletes() {
    let client;
    const mongoUrl = `mongodb://db.aairavx.com/whatsapp_campaign`;
    client = new MongoClient(mongoUrl, {});
    await client.connect();
    const db = client.db('whatsapp_campaign');
    const templetes = await db.collection('templates').find({}).toArray();
    return templetes;
  }

  async sendWhatsAppNotification(mobileNos: String[], templateName: String, campaignName: String) {
    let date = new Date();
    let body = [];
    if (templateName === 'video_cons_cnf_doc') {
      templateName = 'video_cons_cnf_doc';
      body = [
        {
          "type": "body",
          "parameters": [
            {
              type: "text",
              text: "Doctor",
            },
            {
              type: "text",
              text: "Patient",
            },
            {
              type: "text",
              text: date.toLocaleString()
            }
          ]
        },
        {
          "type": "button",
          "sub_type": "url",
          "index": 0,
          "parameters": [
            {
              "type": "text",
              "text": `appointmentId=1`
            }
          ]
        }
      ]
    } else if (templateName = 'video_consultation_cnf_user') {

      templateName = 'video_consultation_cnf_user';
      body = [
        {
          "type": "body",
          "parameters": [
            {
              type: "text",
              text: "Patient",

            },
            {
              type: "text",
              text: "Doctor",
            },
            {
              type: "text",
              text: date.toLocaleString()
            },
            {
              type: "text",
              text: `https://clinicspots.com`
            }
          ]
        },
        {
          "type": "button",
          "sub_type": "url",
          "index": 0,
          "parameters": [
            {
              "type": "text",
              "text": `appointmentId=2`
            }
          ]
        }
      ]
    } else if (templateName = 'inclinic_consult_cnf_user') {
      templateName = 'inclinic_consult_cnf_user';
      body = [
        {
          "type": "body",
          "parameters": [
            {
              type: "text",
              text: "Patient",
            },
            {
              type: "text",
              text: "Doctor",
            },
            {
              type: "text",
              text: date.toLocaleString()
            },
            {
              type: "text",
              text: "https://clinicspots.com"
            }
          ]
        },
        {
          type: "button",
          sub_type: "url",
          index: 1,
          parameters: [
            {
              type: "text",
              text: `https://clinicspots.com`
            }
          ]


        }]
    }

    const results = [];
    for (const mobileNo of mobileNos) {
      try {
        // Send WhatsApp message
        const response = await axios.post(
          "https://newapi.clinicspots.com/api/site/utilities/send-custom-message",
          {
            phone: mobileNo,
            templateName: templateName,
            languageCode: "en",
            components: body
          },
          {
            headers: {
              'x-api-key': `15dd699e-aecf-4f73-8bc1-1db2e89f02a0`,
            }
          }
        );

        const campaignsClient = new MongoClient('mongodb://db.aairavx.com/whatsapp_campaign', {});
        await campaignsClient.connect();
        const campaignsDb = campaignsClient.db('whatsapp_campaign');
        const res = await campaignsDb.collection('campaigns').insertOne({
          campaignName,
          templateName,
          phoneNumber: `+91${mobileNo}`,
          parameters: body.reduce((acc, comp) => {
            if (comp.type === "body" && Array.isArray(comp.parameters)) {
              comp.parameters.forEach((param, idx) => {
                if (param.type === "text") {
                  // Map parameter names based on templateName
                  if (templateName === 'video_cons_cnf_doc') {
                    if (idx === 0) acc["Doctor Name"] = param.text;
                    if (idx === 1) acc["Patient Name"] = param.text;
                    if (idx === 2) acc["Date and Time"] = param.text;
                  } else if (templateName === 'video_consultation_cnf_user') {
                    if (idx === 0) acc["Patient Name"] = param.text;
                    if (idx === 1) acc["Doctor Name"] = param.text;
                    if (idx === 2) acc["Date and Time"] = param.text;
                    if (idx === 3) acc["URL"] = param.text;
                  } else if (templateName === 'inclinic_consult_cnf_user') {
                    if (idx === 0) acc["Patient Name"] = param.text;
                    if (idx === 1) acc["Doctor Name"] = param.text;
                    if (idx === 2) acc["Date and Time"] = param.text;
                    if (idx === 3) acc["URL"] = param.text;
                  }
                }
              });
            }
            return acc;
          }, {}),
          status: response.data.success ? 'sent' : 'failed',
          channel: 'whatsapp',
          createdAt: new Date(),
          updatedAt: new Date(),
          result: response.data.result,
          sentAt: new Date(),
        });

        results.push({
          mobileNo,
          success: true,
        });

        console.log(`Message sent to ${mobileNo} and saved to DB`);
        await campaignsClient.close();
      } catch (error) {
        console.error(`Error processing ${mobileNo}:`, error);
        results.push({
          mobileNo,
          success: false,
          error: error.message
        });
      }
    }
    return {
      success: true,
      results: results
    };

  }

  async getCampaigns() {
    const client = new MongoClient('mongodb://db.aairavx.com/whatsapp_campaign', {});
    await client.connect();
    const db = client.db('whatsapp_campaign');
    const campaigns = await db.collection('campaigns').find({}).toArray();
    await client.close();

    // Group campaigns by campaignName and templateName
    const grouped = campaigns.reduce((acc, campaign) => {
      const key = `${campaign.campaignName}__${campaign.templateName}`;
      if (!acc[key]) acc[key] = [];
      acc[key].push(campaign);
      return acc;
    }, {} as Record<string, any[]>);

    // Build result object
    const result = Object.entries(grouped).map(([key, records]) => {
      const [campaignName, templateName] = key.split('__');
      const allSent = records.every(r => r.status === 'sent');
      return {
      campaignName,
      templateName,
      records,
      count: records.length,
      status: allSent ? 'sent' : 'failed'
      };
    });

    return result;
  }
}
