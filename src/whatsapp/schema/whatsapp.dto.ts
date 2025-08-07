import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, IsBoolean } from 'class-validator';

export class WhatsAppBody {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  msg: String;

  @ApiProperty()
  @IsString()
  header?: String;

  @ApiProperty()
  @IsBoolean()
  isTemplate?: Boolean;
}

export class CreateWhatsAppLog {
  @IsString()
  @IsNotEmpty()
  messageId?: String;

  @IsString()
  @IsNotEmpty()
  status: String;

  @IsNumber()
  @IsNotEmpty()
  mobileNo: Number;

  @IsString()
  provider?: String;

  @IsString()
  type?: String;

  @IsNumber()
  otp?: Number;

  @IsNumber()
  campaignId?: Number;
}

export class ParameterBody {
  @ApiProperty()
  @IsString()
  name: String;

  @ApiProperty()
  @IsString()
  value: String;
}

export class WATIRequestBody {
  @ApiProperty()
  @IsString()
  template_name: String;

  @ApiProperty()
  @IsString()
  broadcast_name: String;

  @ApiProperty()
  parameters: Array<ParameterBody> | []
}

export class CampaignNotificationRequestBody {
  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  mobileNo: Number;

  @ApiProperty()
  @IsNotEmpty()
  params: WATIRequestBody;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  campaignId: Number;
}