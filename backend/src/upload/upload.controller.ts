import { Controller, Post, UseInterceptors, UploadedFile, UseGuards, Body, Get, Param, Res } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from './upload.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Response } from 'express';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('folder') folder?: string,
  ) {
    if (!file) {
      throw new Error('No file uploaded');
    }

    const fileUrl = await this.uploadService.uploadFile(file, folder);
    return {
      success: true,
      url: fileUrl,
      message: 'File uploaded successfully',
    };
  }

  @Get('proxy/:fileName')
  async getFile(@Param('fileName') fileName: string, @Res() res: Response) {
    try {
      const fileStream = await this.uploadService.getFileStream(fileName);
      fileStream.pipe(res);
    } catch (error) {
      res.status(404).send('File not found');
    }
  }
}


