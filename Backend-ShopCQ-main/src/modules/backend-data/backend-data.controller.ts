import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { BackendDataService } from './backend-data.service';
import { CreateColorDto } from './dto/create-color.dto';
import { UpdateColorDto } from './dto/update-color.dto';
import { CreateFabricDto } from './dto/create-fabric.dto';
import { UpdateFabricDto } from './dto/update-fabric.dto';
import { CreateAccessoryTypeDto } from './dto/create-accessory-type.dto';
import { UpdateAccessoryTypeDto } from './dto/update-accessory-type.dto';
import { CreateSizeDto } from './dto/create-size.dto';
import { UpdateSizeDto } from './dto/update-size.dto';
import { CreateFitTypeDto } from './dto/create-fit-type.dto';
import { UpdateFitTypeDto } from './dto/update-fit-type.dto';
import { CreateSleeveTypeDto } from './dto/create-sleeve-type.dto';
import { UpdateSleeveTypeDto } from './dto/update-sleeve-type.dto';
import { CreatePatternDto } from './dto/create-pattern.dto';
import { UpdatePatternDto } from './dto/update-pattern.dto';
import { BulkCreateColorsDto } from './dto/bulk-create-colors.dto';
import { BulkCreateFitTypesDto } from './dto/bulk-create-fit-types.dto';
import { BulkCreateSleeveTypesDto } from './dto/bulk-create-sleeve-types.dto';
import { BulkCreatePatternsDto } from './dto/bulk-create-patterns.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { Color } from './entities/color.entity';
import { Fabric } from './entities/fabric.entity';
import { AccessoryType } from './entities/accessory-type.entity';
import { Size } from './entities/size.entity';
import { FitType } from './entities/fit-type.entity';
import { SleeveType } from './entities/sleeve-type.entity';
import { Pattern } from './entities/pattern.entity';

@ApiTags('Backend Data Management')
@Controller('backend-data')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class BackendDataController {
  constructor(private readonly backendDataService: BackendDataService) {}

  // ==================== COLORS ====================

  @Post('colors')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new color', description: 'Admin only - Create a new color with name and hex code' })
  @ApiBody({ type: CreateColorDto })
  @ApiResponse({ status: 201, description: 'Color created successfully', type: Color })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid hex code format' })
  @ApiResponse({ status: 409, description: 'Conflict - Color with this name or hex code already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  createColor(@Body() createColorDto: CreateColorDto): Promise<Color> {
    return this.backendDataService.createColor(createColorDto);
  }

  @Post('colors/bulk')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Bulk create colors', description: 'Admin only - Create multiple colors at once (max 100)' })
  @ApiBody({ type: BulkCreateColorsDto })
  @ApiResponse({ status: 201, description: 'Colors created successfully', type: [Color] })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid data format' })
  @ApiResponse({ status: 409, description: 'Conflict - Some colors already exist' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  bulkCreateColors(@Body() bulkCreateColorsDto: BulkCreateColorsDto): Promise<Color[]> {
    return this.backendDataService.bulkCreateColors(bulkCreateColorsDto);
  }

  @Get('colors')
  @ApiOperation({ summary: 'Get all active colors', description: 'Retrieve all active colors ordered by name' })
  @ApiResponse({ status: 200, description: 'Colors retrieved successfully', type: [Color] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAllColors(): Promise<Color[]> {
    return this.backendDataService.findAllColors();
  }

  @Get('colors/:id')
  @ApiOperation({ summary: 'Get color by ID', description: 'Retrieve a specific color by its ID' })
  @ApiParam({ name: 'id', description: 'Color ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Color retrieved successfully', type: Color })
  @ApiResponse({ status: 404, description: 'Color not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findColorById(@Param('id', ParseIntPipe) id: number): Promise<Color> {
    return this.backendDataService.findColorById(id);
  }

  @Patch('colors/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update color', description: 'Admin only - Update an existing color' })
  @ApiParam({ name: 'id', description: 'Color ID', type: 'number' })
  @ApiBody({ type: UpdateColorDto })
  @ApiResponse({ status: 200, description: 'Color updated successfully', type: Color })
  @ApiResponse({ status: 404, description: 'Color not found' })
  @ApiResponse({ status: 409, description: 'Conflict - Color with this name or hex code already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  updateColor(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateColorDto: UpdateColorDto,
  ): Promise<Color> {
    return this.backendDataService.updateColor(id, updateColorDto);
  }

  @Delete('colors/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete color', description: 'Admin only - Soft delete a color (sets isActive to false)' })
  @ApiParam({ name: 'id', description: 'Color ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Color deleted successfully' })
  @ApiResponse({ status: 404, description: 'Color not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  deleteColor(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.backendDataService.deleteColor(id);
  }

  // ==================== FABRICS ====================

  @Post('fabrics')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new fabric', description: 'Admin only - Create a new fabric type' })
  @ApiBody({ type: CreateFabricDto })
  @ApiResponse({ status: 201, description: 'Fabric created successfully', type: Fabric })
  @ApiResponse({ status: 409, description: 'Conflict - Fabric with this name already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  createFabric(@Body() createFabricDto: CreateFabricDto): Promise<Fabric> {
    return this.backendDataService.createFabric(createFabricDto);
  }

  @Get('fabrics')
  @ApiOperation({ summary: 'Get all active fabrics', description: 'Retrieve all active fabrics ordered by name' })
  @ApiResponse({ status: 200, description: 'Fabrics retrieved successfully', type: [Fabric] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAllFabrics(): Promise<Fabric[]> {
    return this.backendDataService.findAllFabrics();
  }

  @Get('fabrics/:id')
  @ApiOperation({ summary: 'Get fabric by ID', description: 'Retrieve a specific fabric by its ID' })
  @ApiParam({ name: 'id', description: 'Fabric ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Fabric retrieved successfully', type: Fabric })
  @ApiResponse({ status: 404, description: 'Fabric not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findFabricById(@Param('id', ParseIntPipe) id: number): Promise<Fabric> {
    return this.backendDataService.findFabricById(id);
  }

  @Patch('fabrics/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update fabric', description: 'Admin only - Update an existing fabric' })
  @ApiParam({ name: 'id', description: 'Fabric ID', type: 'number' })
  @ApiBody({ type: UpdateFabricDto })
  @ApiResponse({ status: 200, description: 'Fabric updated successfully', type: Fabric })
  @ApiResponse({ status: 404, description: 'Fabric not found' })
  @ApiResponse({ status: 409, description: 'Conflict - Fabric with this name already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  updateFabric(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateFabricDto: UpdateFabricDto,
  ): Promise<Fabric> {
    return this.backendDataService.updateFabric(id, updateFabricDto);
  }

  @Delete('fabrics/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete fabric', description: 'Admin only - Soft delete a fabric (sets isActive to false)' })
  @ApiParam({ name: 'id', description: 'Fabric ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Fabric deleted successfully' })
  @ApiResponse({ status: 404, description: 'Fabric not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  deleteFabric(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.backendDataService.deleteFabric(id);
  }

  // ==================== ACCESSORY TYPES ====================

  @Post('accessory-types')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new accessory type', description: 'Admin only - Create a new accessory type' })
  @ApiBody({ type: CreateAccessoryTypeDto })
  @ApiResponse({ status: 201, description: 'Accessory type created successfully', type: AccessoryType })
  @ApiResponse({ status: 409, description: 'Conflict - Accessory type with this name already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  createAccessoryType(@Body() createAccessoryTypeDto: CreateAccessoryTypeDto): Promise<AccessoryType> {
    return this.backendDataService.createAccessoryType(createAccessoryTypeDto);
  }

  @Get('accessory-types')
  @ApiOperation({ summary: 'Get all active accessory types', description: 'Retrieve all active accessory types ordered by name' })
  @ApiResponse({ status: 200, description: 'Accessory types retrieved successfully', type: [AccessoryType] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAllAccessoryTypes(): Promise<AccessoryType[]> {
    return this.backendDataService.findAllAccessoryTypes();
  }

  @Get('accessory-types/:id')
  @ApiOperation({ summary: 'Get accessory type by ID', description: 'Retrieve a specific accessory type by its ID' })
  @ApiParam({ name: 'id', description: 'Accessory type ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Accessory type retrieved successfully', type: AccessoryType })
  @ApiResponse({ status: 404, description: 'Accessory type not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAccessoryTypeById(@Param('id', ParseIntPipe) id: number): Promise<AccessoryType> {
    return this.backendDataService.findAccessoryTypeById(id);
  }

  @Patch('accessory-types/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update accessory type', description: 'Admin only - Update an existing accessory type' })
  @ApiParam({ name: 'id', description: 'Accessory type ID', type: 'number' })
  @ApiBody({ type: UpdateAccessoryTypeDto })
  @ApiResponse({ status: 200, description: 'Accessory type updated successfully', type: AccessoryType })
  @ApiResponse({ status: 404, description: 'Accessory type not found' })
  @ApiResponse({ status: 409, description: 'Conflict - Accessory type with this name already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  updateAccessoryType(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAccessoryTypeDto: UpdateAccessoryTypeDto,
  ): Promise<AccessoryType> {
    return this.backendDataService.updateAccessoryType(id, updateAccessoryTypeDto);
  }

  @Delete('accessory-types/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete accessory type', description: 'Admin only - Soft delete an accessory type (sets isActive to false)' })
  @ApiParam({ name: 'id', description: 'Accessory type ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Accessory type deleted successfully' })
  @ApiResponse({ status: 404, description: 'Accessory type not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  deleteAccessoryType(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.backendDataService.deleteAccessoryType(id);
  }

  // ==================== SIZES ====================

  @Post('sizes')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new size', description: 'Admin only - Create a new size option' })
  @ApiBody({ type: CreateSizeDto })
  @ApiResponse({ status: 201, description: 'Size created successfully', type: Size })
  @ApiResponse({ status: 409, description: 'Conflict - Size with this name already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  createSize(@Body() createSizeDto: CreateSizeDto): Promise<Size> {
    return this.backendDataService.createSize(createSizeDto);
  }

  @Get('sizes')
  @ApiOperation({ summary: 'Get all active sizes', description: 'Retrieve all active sizes ordered by name' })
  @ApiResponse({ status: 200, description: 'Sizes retrieved successfully', type: [Size] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAllSizes(): Promise<Size[]> {
    return this.backendDataService.findAllSizes();
  }

  @Get('sizes/:id')
  @ApiOperation({ summary: 'Get size by ID', description: 'Retrieve a specific size by its ID' })
  @ApiParam({ name: 'id', description: 'Size ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Size retrieved successfully', type: Size })
  @ApiResponse({ status: 404, description: 'Size not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findSizeById(@Param('id', ParseIntPipe) id: number): Promise<Size> {
    return this.backendDataService.findSizeById(id);
  }

  @Patch('sizes/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update size', description: 'Admin only - Update an existing size' })
  @ApiParam({ name: 'id', description: 'Size ID', type: 'number' })
  @ApiBody({ type: UpdateSizeDto })
  @ApiResponse({ status: 200, description: 'Size updated successfully', type: Size })
  @ApiResponse({ status: 404, description: 'Size not found' })
  @ApiResponse({ status: 409, description: 'Conflict - Size with this name already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  updateSize(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSizeDto: UpdateSizeDto,
  ): Promise<Size> {
    return this.backendDataService.updateSize(id, updateSizeDto);
  }

  @Delete('sizes/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete size', description: 'Admin only - Soft delete a size (sets isActive to false)' })
  @ApiParam({ name: 'id', description: 'Size ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Size deleted successfully' })
  @ApiResponse({ status: 404, description: 'Size not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  deleteSize(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.backendDataService.deleteSize(id);
  }

  // ==================== FIT TYPES ====================

  @Post('fit-types')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new fit type', description: 'Admin only - Create a new fit type for clothing' })
  @ApiBody({ type: CreateFitTypeDto })
  @ApiResponse({ status: 201, description: 'Fit type created successfully', type: FitType })
  @ApiResponse({ status: 409, description: 'Conflict - Fit type with this name already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  createFitType(@Body() createFitTypeDto: CreateFitTypeDto): Promise<FitType> {
    return this.backendDataService.createFitType(createFitTypeDto);
  }

  @Post('fit-types/bulk')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Bulk create fit types', description: 'Admin only - Create multiple fit types at once (max 100)' })
  @ApiBody({ type: BulkCreateFitTypesDto })
  @ApiResponse({ status: 201, description: 'Fit types created successfully', type: [FitType] })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid data format' })
  @ApiResponse({ status: 409, description: 'Conflict - Some fit types already exist' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  bulkCreateFitTypes(@Body() bulkCreateFitTypesDto: BulkCreateFitTypesDto): Promise<FitType[]> {
    return this.backendDataService.bulkCreateFitTypes(bulkCreateFitTypesDto);
  }

  @Get('fit-types')
  @ApiOperation({ summary: 'Get all active fit types', description: 'Retrieve all active fit types ordered by name' })
  @ApiResponse({ status: 200, description: 'Fit types retrieved successfully', type: [FitType] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAllFitTypes(): Promise<FitType[]> {
    return this.backendDataService.findAllFitTypes();
  }

  @Get('fit-types/:id')
  @ApiOperation({ summary: 'Get fit type by ID', description: 'Retrieve a specific fit type by its ID' })
  @ApiParam({ name: 'id', description: 'Fit type ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Fit type retrieved successfully', type: FitType })
  @ApiResponse({ status: 404, description: 'Fit type not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findFitTypeById(@Param('id', ParseIntPipe) id: number): Promise<FitType> {
    return this.backendDataService.findFitTypeById(id);
  }

  @Patch('fit-types/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update fit type', description: 'Admin only - Update an existing fit type' })
  @ApiParam({ name: 'id', description: 'Fit type ID', type: 'number' })
  @ApiBody({ type: UpdateFitTypeDto })
  @ApiResponse({ status: 200, description: 'Fit type updated successfully', type: FitType })
  @ApiResponse({ status: 404, description: 'Fit type not found' })
  @ApiResponse({ status: 409, description: 'Conflict - Fit type with this name already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  updateFitType(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateFitTypeDto: UpdateFitTypeDto,
  ): Promise<FitType> {
    return this.backendDataService.updateFitType(id, updateFitTypeDto);
  }

  @Delete('fit-types/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete fit type', description: 'Admin only - Soft delete a fit type (sets isActive to false)' })
  @ApiParam({ name: 'id', description: 'Fit type ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Fit type deleted successfully' })
  @ApiResponse({ status: 404, description: 'Fit type not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  deleteFitType(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.backendDataService.deleteFitType(id);
  }

  // ==================== SLEEVE TYPES ====================

  @Post('sleeve-types')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new sleeve type', description: 'Admin only - Create a new sleeve type for clothing' })
  @ApiBody({ type: CreateSleeveTypeDto })
  @ApiResponse({ status: 201, description: 'Sleeve type created successfully', type: SleeveType })
  @ApiResponse({ status: 409, description: 'Conflict - Sleeve type with this name already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  createSleeveType(@Body() createSleeveTypeDto: CreateSleeveTypeDto): Promise<SleeveType> {
    return this.backendDataService.createSleeveType(createSleeveTypeDto);
  }

  @Post('sleeve-types/bulk')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Bulk create sleeve types', description: 'Admin only - Create multiple sleeve types at once (max 100)' })
  @ApiBody({ type: BulkCreateSleeveTypesDto })
  @ApiResponse({ status: 201, description: 'Sleeve types created successfully', type: [SleeveType] })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid data format' })
  @ApiResponse({ status: 409, description: 'Conflict - Some sleeve types already exist' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  bulkCreateSleeveTypes(@Body() bulkCreateSleeveTypesDto: BulkCreateSleeveTypesDto): Promise<SleeveType[]> {
    return this.backendDataService.bulkCreateSleeveTypes(bulkCreateSleeveTypesDto);
  }

  @Get('sleeve-types')
  @ApiOperation({ summary: 'Get all active sleeve types', description: 'Retrieve all active sleeve types ordered by name' })
  @ApiResponse({ status: 200, description: 'Sleeve types retrieved successfully', type: [SleeveType] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAllSleeveTypes(): Promise<SleeveType[]> {
    return this.backendDataService.findAllSleeveTypes();
  }

  @Get('sleeve-types/:id')
  @ApiOperation({ summary: 'Get sleeve type by ID', description: 'Retrieve a specific sleeve type by its ID' })
  @ApiParam({ name: 'id', description: 'Sleeve type ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Sleeve type retrieved successfully', type: SleeveType })
  @ApiResponse({ status: 404, description: 'Sleeve type not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findSleeveTypeById(@Param('id', ParseIntPipe) id: number): Promise<SleeveType> {
    return this.backendDataService.findSleeveTypeById(id);
  }

  @Patch('sleeve-types/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update sleeve type', description: 'Admin only - Update an existing sleeve type' })
  @ApiParam({ name: 'id', description: 'Sleeve type ID', type: 'number' })
  @ApiBody({ type: UpdateSleeveTypeDto })
  @ApiResponse({ status: 200, description: 'Sleeve type updated successfully', type: SleeveType })
  @ApiResponse({ status: 404, description: 'Sleeve type not found' })
  @ApiResponse({ status: 409, description: 'Conflict - Sleeve type with this name already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  updateSleeveType(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSleeveTypeDto: UpdateSleeveTypeDto,
  ): Promise<SleeveType> {
    return this.backendDataService.updateSleeveType(id, updateSleeveTypeDto);
  }

  @Delete('sleeve-types/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete sleeve type', description: 'Admin only - Soft delete a sleeve type (sets isActive to false)' })
  @ApiParam({ name: 'id', description: 'Sleeve type ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Sleeve type deleted successfully' })
  @ApiResponse({ status: 404, description: 'Sleeve type not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  deleteSleeveType(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.backendDataService.deleteSleeveType(id);
  }

  // ==================== PATTERNS ====================

  @Post('patterns')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new pattern', description: 'Admin only - Create a new pattern for clothing' })
  @ApiBody({ type: CreatePatternDto })
  @ApiResponse({ status: 201, description: 'Pattern created successfully', type: Pattern })
  @ApiResponse({ status: 409, description: 'Conflict - Pattern with this name already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  createPattern(@Body() createPatternDto: CreatePatternDto): Promise<Pattern> {
    return this.backendDataService.createPattern(createPatternDto);
  }

  @Post('patterns/bulk')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Bulk create patterns', description: 'Admin only - Create multiple patterns at once (max 100)' })
  @ApiBody({ type: BulkCreatePatternsDto })
  @ApiResponse({ status: 201, description: 'Patterns created successfully', type: [Pattern] })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid data format' })
  @ApiResponse({ status: 409, description: 'Conflict - Some patterns already exist' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  bulkCreatePatterns(@Body() bulkCreatePatternsDto: BulkCreatePatternsDto): Promise<Pattern[]> {
    return this.backendDataService.bulkCreatePatterns(bulkCreatePatternsDto);
  }

  @Get('patterns')
  @ApiOperation({ summary: 'Get all active patterns', description: 'Retrieve all active patterns ordered by name' })
  @ApiResponse({ status: 200, description: 'Patterns retrieved successfully', type: [Pattern] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAllPatterns(): Promise<Pattern[]> {
    return this.backendDataService.findAllPatterns();
  }

  @Get('patterns/:id')
  @ApiOperation({ summary: 'Get pattern by ID', description: 'Retrieve a specific pattern by its ID' })
  @ApiParam({ name: 'id', description: 'Pattern ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Pattern retrieved successfully', type: Pattern })
  @ApiResponse({ status: 404, description: 'Pattern not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findPatternById(@Param('id', ParseIntPipe) id: number): Promise<Pattern> {
    return this.backendDataService.findPatternById(id);
  }

  @Patch('patterns/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update pattern', description: 'Admin only - Update an existing pattern' })
  @ApiParam({ name: 'id', description: 'Pattern ID', type: 'number' })
  @ApiBody({ type: UpdatePatternDto })
  @ApiResponse({ status: 200, description: 'Pattern updated successfully', type: Pattern })
  @ApiResponse({ status: 404, description: 'Pattern not found' })
  @ApiResponse({ status: 409, description: 'Conflict - Pattern with this name already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  updatePattern(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePatternDto: UpdatePatternDto,
  ): Promise<Pattern> {
    return this.backendDataService.updatePattern(id, updatePatternDto);
  }

  @Delete('patterns/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete pattern', description: 'Admin only - Soft delete a pattern (sets isActive to false)' })
  @ApiParam({ name: 'id', description: 'Pattern ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Pattern deleted successfully' })
  @ApiResponse({ status: 404, description: 'Pattern not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  deletePattern(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.backendDataService.deletePattern(id);
  }

  // ==================== ALL BACKEND DATA ====================

  @Get('all')
  @ApiOperation({ 
    summary: 'Get all backend data', 
    description: 'Retrieve all active colors, fabrics, accessory types, sizes, fit types, sleeve types, and patterns in a single request for frontend initialization' 
  })
  @ApiResponse({ 
    status: 200, 
    description: 'All backend data retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        colors: { type: 'array', items: { $ref: '#/components/schemas/Color' } },
        fabrics: { type: 'array', items: { $ref: '#/components/schemas/Fabric' } },
        accessoryTypes: { type: 'array', items: { $ref: '#/components/schemas/AccessoryType' } },
        sizes: { type: 'array', items: { $ref: '#/components/schemas/Size' } },
        fitTypes: { type: 'array', items: { $ref: '#/components/schemas/FitType' } },
        sleeveTypes: { type: 'array', items: { $ref: '#/components/schemas/SleeveType' } },
        patterns: { type: 'array', items: { $ref: '#/components/schemas/Pattern' } },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getAllBackendData() {
    return this.backendDataService.getAllBackendData();
  }
} 