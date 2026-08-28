import mongoose, { Document, Schema } from 'mongoose';

export interface IMessage extends Document {
  id: string;
  conversationId: string;
  senderId: string;
  senderRole: 'artisan' | 'buyer';
  text: string;
  timestamp: string;
  isRead: boolean;
  inquiryId?: string;
}

const messageSchema = new Schema<IMessage>({
  id: { type: String, required: true, unique: true },
  conversationId: { type: String, required: true, index: true },
  senderId: { type: String, required: true },
  senderRole: { type: String, enum: ['artisan', 'buyer'], required: true },
  text: { type: String, required: true },
  timestamp: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  inquiryId: { type: String }
});

const MessageModel = mongoose.model<IMessage>('Message', messageSchema);
export default MessageModel;
