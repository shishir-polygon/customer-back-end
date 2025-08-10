// const client = require('twilio')(accountSid, authToken);
import * as twilio from 'twilio';
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const senderPhone = process.env.TWILIO_PHONE_NUMBER;
const client = twilio(accountSid, authToken);

export const generateSmsCode = () => {
  let smsCode = '';
  while (smsCode.length < 4) {
    smsCode += Math.floor(Math.random() * 10);
  }
  return smsCode;
};

export const sendSms = async (phone_number, text) => {
  const result = await client.messages.create({
    body: text,
    from: senderPhone,
    to: phone_number,
  });
  return result;
};
