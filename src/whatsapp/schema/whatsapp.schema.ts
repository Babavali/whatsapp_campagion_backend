import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type WhatsAppLogDocument = WhatsAppLog & Document;

@Schema({ timestamps: true })
export class WhatsAppLog { 
  @Prop({ required: true })
  messageId: String;

  @Prop({ required: true })
  status: String;

  @Prop({ required: true })
  mobileNo: Number;

  @Prop()
  provider: String;
  
  @Prop()
  type: String;

  @Prop()
  otp: Number;

  @Prop()
  campaignId: Number;
  
  @Prop()
  messageReceived: String;

  @Prop()
  eventCause: String;

  @Prop()
  eventTimeStamp: Number;

  @Prop()
  errorMessage: String;
}

export const WhatsAppLogSchema = SchemaFactory.createForClass(WhatsAppLog);
