import { Controller, Logger, Get, Post, Body, Header } from '@nestjs/common';
import { BASE_API_VERSION_V1 } from '../constant';
import { WhatsAppService } from './whatsapp.service';

@Controller(`${BASE_API_VERSION_V1}/whatsapp`)
export class WhatsAppController {
  private readonly logger: Logger = new Logger(WhatsAppController.name);

  constructor(
    private readonly whatsAppService: WhatsAppService
  ) { }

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
    const { mobileNumber, templateName, campaignName } = body;
    const mobileNumbers = Array.isArray(mobileNumber) ? mobileNumber : [mobileNumber];

    return this.whatsAppService.sendWhatsAppNotification(mobileNumbers, templateName, campaignName);
  }

  @Get('campaigns')
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  @Header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept')
  async getCampaigns() {
    return this.whatsAppService.getCampaigns();
  }
}