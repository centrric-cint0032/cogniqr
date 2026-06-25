import { Controller, Get, Post, Body, Patch, Put, Param, Delete, UseGuards, Request, Query, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProductsService } from './products.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateProductRequest } from '../types/local';
import { UploadService } from '../upload/upload.service';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly uploadService: UploadService,
  ) {}

  @Post()
  // @UseGuards(JwtAuthGuard)
  create(@Body() createProductDto: CreateProductRequest, @Request() req) {
    const restaurantId = req.user?.restaurantId || req.body.restaurantId || '6a38d26272933d6b0b4bb4c9'; // Fallback to seed restaurant ID
    return this.productsService.create(createProductDto, restaurantId);
  }

  @Get()
  findAll(@Query('restaurantId') restaurantId?: string) {
    return this.productsService.findAll(restaurantId);
  }

  @Get('recommended')
  findRecommended(@Query('restaurantId') restaurantId?: string) {
    return this.productsService.findRecommended(restaurantId);
  }

  @Get('best-sellers')
  findBestSellers(@Query('restaurantId') restaurantId?: string) {
    return this.productsService.findBestSellers(restaurantId);
  }

  @Get('category/:category')
  findByCategory(@Param('category') category: string, @Query('restaurantId') restaurantId?: string) {
    return this.productsService.findByCategory(category, restaurantId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Patch(':id')
  // @UseGuards(JwtAuthGuard)
  update(@Param('id') id: string, @Body() updateProductDto: any) {
    return this.productsService.update(id, updateProductDto);
  }

  @Put(':id')
  updatePut(@Param('id') id: string, @Body() updateProductDto: any) {
    return this.productsService.update(id, updateProductDto);
  }

  @Delete(':id')
  // @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }

  @Post('upload-image')
  @UseInterceptors(FileInterceptor('image'))
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    console.log('Upload endpoint called, file:', file);
    
    if (!file) {
      console.log('No file received');
      throw new Error('No file uploaded');
    }
    
    console.log('File details:', {
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size
    });
    
    const imageUrl = await this.uploadService.uploadFile(file, 'products');
    console.log('Upload successful, URL:', imageUrl);
    return { imageUrl };
  }
}
