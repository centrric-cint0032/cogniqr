import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as QRCode from 'qrcode';
import { Table, TableDocument } from '../schemas/table.schema';
import { CreateTableRequest, QRCodeData } from '../types/local';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class TablesService {
  constructor(
    @InjectModel(Table.name) private tableModel: Model<TableDocument>,
    private uploadService: UploadService,
  ) {}

  async create(createTableDto: CreateTableRequest, restaurantId: string): Promise<Table> {
    const table = new this.tableModel({
      ...createTableDto,
      restaurantId,
    });

    const savedTable = await table.save();
    
    // Generate QR code for the table
    const qrData: QRCodeData = {
      tableId: savedTable._id.toString(),
      restaurantId,
      timestamp: Date.now(),
    };

    const qrCodeUrl = `http://localhost:3003/table/${savedTable._id}`;
    const qrCode = await QRCode.toDataURL(qrCodeUrl);
    
    savedTable.qrCode = qrCode;
    return savedTable.save();
  }

  async findAll(restaurantId?: string): Promise<Table[]> {
    const filter = restaurantId ? { restaurantId } : {};
    return this.tableModel.find(filter)
      .populate('restaurantId')
      .populate({
        path: 'activeSessionId',
        populate: {
          path: 'orders',
          model: 'Order',
          populate: {
            path: 'items.productId',
            model: 'Product'
          }
        }
      })
      .exec();
  }

  async findOne(id: string): Promise<Table | null> {
    return this.tableModel.findById(id).populate('restaurantId').exec();
  }

  async findByNumber(number: string, restaurantId?: string): Promise<Table | null> {
    const filter = restaurantId ? { number, restaurantId } : { number };
    return this.tableModel.findOne(filter).populate('restaurantId').exec();
  }

  async update(id: string, updateData: Partial<Table>): Promise<Table | null> {
    return this.tableModel.findByIdAndUpdate(id, updateData, { new: true }).populate('restaurantId').exec();
  }

  async remove(id: string): Promise<Table | null> {
    return this.tableModel.findByIdAndDelete(id).exec();
  }

  async generateQRCode(tableId: string): Promise<string> {
    const table = await this.findOne(tableId);
    if (!table) {
      throw new Error('Table not found');
    }

    const qrData: QRCodeData = {
      tableId: table._id.toString(),
      restaurantId: table.restaurantId.toString(),
      timestamp: Date.now(),
    };

    const qrCodeUrl = `http://localhost:3003/table/${table._id}`;
    const qrCodeDataUrl = await QRCode.toDataURL(qrCodeUrl);
    
    // Upload QR code to Azure Blob storage
    try {
      const qrCodeBlobUrl = await this.uploadService.uploadQRCode(qrCodeDataUrl, table.number);
      
      // Update table with Azure Blob URL
      await this.update(tableId, { qrCode: qrCodeBlobUrl });
      
      return qrCodeBlobUrl;
    } catch (error) {
      console.error('Error uploading QR code to Azure:', error);
      // Fallback to data URL if Azure upload fails
      await this.update(tableId, { qrCode: qrCodeDataUrl });
      return qrCodeDataUrl;
    }
  }
}
