import { ApiTags } from '@nestjs/swagger';
import { Controller, Logger, Get, Post, Query, Body, Header } from '@nestjs/common';

import { BASE_API_VERSION_V1 } from '../constant';
import { WhatsAppService } from './whatsapp.service';
import { CampaignNotificationRequestBody } from './schema/whatsapp.dto';

@Controller(`${BASE_API_VERSION_V1}/whatsapp`)
@ApiTags('whatsapp')
export class WhatsAppController {
  private readonly logger: Logger = new Logger(WhatsAppController.name);

  constructor(
    private readonly whatsAppService: WhatsAppService
  ) { }

  private generateOTP(): Number {
    return Math.floor(100000 + Math.random() * 900000);
  }

  @Get()
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  @Header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept')
  async getNotification(@Query('mobileNo') mobileNo: String) {
    this.logger.log(`GET: Send Notification ${mobileNo}`)

    const otp = this.generateOTP();
    return (await this.whatsAppService.sendWhatsAppNotificationThroughWATI
      (
        mobileNo, 
        { template_name: "welcome_wati_v2", 
          broadcast_name: "welcome_wati_v2", 
          parameters: [ { name: "name", value: "User" } ] 
        },
        'OTP',
        otp
      )
    );
  }

  @Post()
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  @Header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept')
  async postNotification(@Body() requestBody) {
    this.logger.log(`POST: Send Notification ${JSON.stringify(requestBody)}`)
    const { mobileNo, body } = requestBody;

    const otp = this.generateOTP();
    const params = { ...body, parameters: [ { name: "name", value: 'User' } ] };

    return (await this.whatsAppService.sendWhatsAppNotificationThroughWATI(mobileNo, params, 'OTP', otp));
  }

  // Post API for Campaign Notification
  @Post('campaign')
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  @Header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept')
  async postCampaignNotification(@Body() requestBody: CampaignNotificationRequestBody ) {
    this.logger.log(`POST: Send Campaign Notification ${JSON.stringify(requestBody)}`)
    const { mobileNo, params, campaignId } = requestBody;

    const response = (await this.whatsAppService.sendWhatsAppNotificationThroughWATI(String(mobileNo), params, 'Campaign', campaignId));
    return response;
  }

  @Get('templetes')
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  @Header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept')
  async getTempletes() {
    return (await this.whatsAppService.getWhatsAppTempletes());
  }

  @Post('sendMeassage')
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  @Header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept')
  async sendMessage(@Body() body) {
    this.logger.log(`POST: Send Message ${JSON.stringify(body)}`);
    const { mobileNumber, templateName,campaignName } = body;
     const mobileNumbers = Array.isArray(mobileNumber) ? mobileNumber : [mobileNumber];

    return this.whatsAppService.sendWhatsAppNotification(mobileNumbers,templateName,campaignName);
  }

  @Get('campaigns')
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  @Header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept')
  async getCampaigns() {
    return this.whatsAppService.getCampaigns();
  }
}