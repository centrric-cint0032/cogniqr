import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BlobServiceClient, StorageSharedKeyCredential } from '@azure/storage-blob';

@Injectable()
export class UploadService {
  private blobServiceClient: BlobServiceClient;
  private containerName: string;

  constructor(private configService: ConfigService) {
    const accountName = this.configService.get('AZURE_STORAGE_ACCOUNT');
    const accountKey = this.configService.get('AZURE_STORAGE_KEY');
    this.containerName = this.configService.get('AZURE_CONTAINER_NAME', 'uploads');

    const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);
    this.blobServiceClient = new BlobServiceClient(
      `https://${accountName}.blob.core.windows.net`,
      sharedKeyCredential
    );
  }

  async uploadFile(file: Express.Multer.File, folder: string = 'general'): Promise<string> {
    try {
      const containerClient = this.blobServiceClient.getContainerClient(this.containerName);
      
      // Ensure container exists with public access
      await containerClient.createIfNotExists({
        access: 'blob'
      });

      const fileName = `${folder}/${Date.now()}-${file.originalname}`;
      const blockBlobClient = containerClient.getBlockBlobClient(fileName);

      await blockBlobClient.upload(file.buffer, file.buffer.length, {
        blobHTTPHeaders: {
          blobContentType: file.mimetype,
        },
      });

      // Return Azure Blob URL
      return blockBlobClient.url;
    } catch (error) {
      console.error('Azure upload failed, falling back to local storage:', error);
      
      // Fallback to local storage if Azure fails
      const fs = require('fs');
      const path = require('path');
      
      const uploadsDir = path.join(process.cwd(), 'uploads', folder);
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      
      const fileName = `${Date.now()}-${file.originalname}`;
      const filePath = path.join(uploadsDir, fileName);
      
      fs.writeFileSync(filePath, file.buffer);
      
      return `http://localhost:3001/uploads/${folder}/${fileName}`;
    }
  }

  async getFileStream(fileName: string): Promise<NodeJS.ReadableStream> {
    const containerClient = this.blobServiceClient.getContainerClient(this.containerName);
    const blockBlobClient = containerClient.getBlockBlobClient(fileName);
    
    const downloadResponse = await blockBlobClient.download();
    return downloadResponse.readableStreamBody!;
  }

  async deleteFile(fileUrl: string): Promise<boolean> {
    try {
      const url = new URL(fileUrl);
      const pathParts = url.pathname.split('/');
      const containerName = pathParts[1];
      const fileName = pathParts.slice(2).join('/');

      const containerClient = this.blobServiceClient.getContainerClient(containerName);
      const blockBlobClient = containerClient.getBlockBlobClient(fileName);
      
      await blockBlobClient.delete();
      return true;
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    }
  }

  async uploadQRCode(qrCodeDataUrl: string, tableNumber: string): Promise<string> {
    try {
      const containerClient = this.blobServiceClient.getContainerClient(this.containerName);
      
      // Ensure container exists with public access
      await containerClient.createIfNotExists({
        access: 'blob'
      });

      // Convert data URL to buffer
      const base64Data = qrCodeDataUrl.split(',')[1];
      const buffer = Buffer.from(base64Data, 'base64');

      const fileName = `qr-codes/table-${tableNumber}-${Date.now()}.png`;
      const blockBlobClient = containerClient.getBlockBlobClient(fileName);

      await blockBlobClient.upload(buffer, buffer.length, {
        blobHTTPHeaders: {
          blobContentType: 'image/png',
        },
      });

      // Return Azure Blob URL
      return blockBlobClient.url;
    } catch (error) {
      console.error('Azure QR upload failed, falling back to local storage:', error);
      
      // Fallback to local storage
      const fs = require('fs');
      const path = require('path');
      
      const qrCodesDir = path.join(process.cwd(), 'uploads', 'qr-codes');
      if (!fs.existsSync(qrCodesDir)) {
        fs.mkdirSync(qrCodesDir, { recursive: true });
      }
      
      const base64Data = qrCodeDataUrl.split(',')[1];
      const buffer = Buffer.from(base64Data, 'base64');

      const fileName = `table-${tableNumber}-${Date.now()}.png`;
      const filePath = path.join(qrCodesDir, fileName);
      
      fs.writeFileSync(filePath, buffer);
      
      return `http://localhost:3001/uploads/qr-codes/${fileName}`;
    }
  }
}


