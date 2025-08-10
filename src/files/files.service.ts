import { Injectable } from '@nestjs/common';
import { v4 as uuid } from 'uuid';
import { S3 } from 'aws-sdk';

@Injectable()
export class FilesService {
  async uploadPublicFile(
    dataBuffer: Buffer,
    filename: string,
    mimetype: string,
    source: string,
  ) {
    const s3 = new S3();
    const params = {
      Bucket: process.env.AWS_PUBLIC_BUCKET_NAME,
      Body: dataBuffer,
      ContentType: mimetype,
      Key: `${source}-${uuid()}-${filename}`,
      ACL: 'public-read',
    };
    return new Promise((resolve, reject) => {
      s3.upload(params, async (err, data) => {
        if (err) {
          reject(err);
        }
        return resolve(data);
      });
    });
  }
  async deleteFile(Key: string) {
    const s3 = new S3();
    const params = {
      Bucket: process.env.AWS_PUBLIC_BUCKET_NAME,
      Key,
    };
    return new Promise((resolve, reject) => {
      s3.deleteObject(params, async (err, data) => {
        if (err) {
          reject(err);
        }
        return resolve(data);
      });
    });
  }
}
