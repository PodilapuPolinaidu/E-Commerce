import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Color } from './entities/color.entity';
import { Fabric } from './entities/fabric.entity';
import { AccessoryType } from './entities/accessory-type.entity';
import { Size } from './entities/size.entity';
import { FitType } from './entities/fit-type.entity';
import { SleeveType } from './entities/sleeve-type.entity';
import { Pattern } from './entities/pattern.entity';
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

@Injectable()
export class BackendDataService {
  constructor(
    @InjectRepository(Color)
    private colorRepository: Repository<Color>,
    @InjectRepository(Fabric)
    private fabricRepository: Repository<Fabric>,
    @InjectRepository(AccessoryType)
    private accessoryTypeRepository: Repository<AccessoryType>,
    @InjectRepository(Size)
    private sizeRepository: Repository<Size>,
    @InjectRepository(FitType)
    private fitTypeRepository: Repository<FitType>,
    @InjectRepository(SleeveType)
    private sleeveTypeRepository: Repository<SleeveType>,
    @InjectRepository(Pattern)
    private patternRepository: Repository<Pattern>,
  ) {}

  // Color CRUD operations
  async createColor(createColorDto: CreateColorDto): Promise<Color> {
    try {
      const color = this.colorRepository.create(createColorDto);
      return await this.colorRepository.save(color);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Color with this name or hex code already exists');
      }
      throw error;
    }
  }

  async findAllColors(): Promise<Color[]> {
    return await this.colorRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findColorById(id: number): Promise<Color> {
    const color = await this.colorRepository.findOne({ where: { id } });
    if (!color) {
      throw new NotFoundException(`Color with ID ${id} not found`);
    }
    return color;
  }

  async updateColor(id: number, updateColorDto: UpdateColorDto): Promise<Color> {
    const color = await this.findColorById(id);
    try {
      Object.assign(color, updateColorDto);
      return await this.colorRepository.save(color);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Color with this name or hex code already exists');
      }
      throw error;
    }
  }

  async deleteColor(id: number): Promise<void> {
    const color = await this.findColorById(id);
    color.isActive = false;
    await this.colorRepository.save(color);
  }

  async bulkCreateColors(bulkCreateColorsDto: BulkCreateColorsDto): Promise<Color[]> {
    const createdColors: Color[] = [];
    const errors: string[] = [];

    for (const colorData of bulkCreateColorsDto.colors) {
      try {
        const color = this.colorRepository.create(colorData);
        const savedColor = await this.colorRepository.save(color);
        createdColors.push(savedColor);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          errors.push(`Color "${colorData.name}" already exists`);
        } else {
          errors.push(`Failed to create color "${colorData.name}": ${error.message}`);
        }
      }
    }

    if (errors.length > 0) {
      throw new ConflictException({
        message: 'Some colors could not be created',
        created: createdColors,
        errors: errors
      });
    }

    return createdColors;
  }

  // Fabric CRUD operations
  async createFabric(createFabricDto: CreateFabricDto): Promise<Fabric> {
    try {
      const fabric = this.fabricRepository.create(createFabricDto);
      return await this.fabricRepository.save(fabric);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Fabric with this name already exists');
      }
      throw error;
    }
  }

  async findAllFabrics(): Promise<Fabric[]> {
    return await this.fabricRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findFabricById(id: number): Promise<Fabric> {
    const fabric = await this.fabricRepository.findOne({ where: { id } });
    if (!fabric) {
      throw new NotFoundException(`Fabric with ID ${id} not found`);
    }
    return fabric;
  }

  async updateFabric(id: number, updateFabricDto: UpdateFabricDto): Promise<Fabric> {
    const fabric = await this.findFabricById(id);
    try {
      Object.assign(fabric, updateFabricDto);
      return await this.fabricRepository.save(fabric);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Fabric with this name already exists');
      }
      throw error;
    }
  }

  async deleteFabric(id: number): Promise<void> {
    const fabric = await this.findFabricById(id);
    fabric.isActive = false;
    await this.fabricRepository.save(fabric);
  }

  // Accessory Type CRUD operations
  async createAccessoryType(createAccessoryTypeDto: CreateAccessoryTypeDto): Promise<AccessoryType> {
    try {
      const accessoryType = this.accessoryTypeRepository.create(createAccessoryTypeDto);
      return await this.accessoryTypeRepository.save(accessoryType);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Accessory type with this name already exists');
      }
      throw error;
    }
  }

  async findAllAccessoryTypes(): Promise<AccessoryType[]> {
    return await this.accessoryTypeRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findAccessoryTypeById(id: number): Promise<AccessoryType> {
    const accessoryType = await this.accessoryTypeRepository.findOne({ where: { id } });
    if (!accessoryType) {
      throw new NotFoundException(`Accessory type with ID ${id} not found`);
    }
    return accessoryType;
  }

  async updateAccessoryType(id: number, updateAccessoryTypeDto: UpdateAccessoryTypeDto): Promise<AccessoryType> {
    const accessoryType = await this.findAccessoryTypeById(id);
    try {
      Object.assign(accessoryType, updateAccessoryTypeDto);
      return await this.accessoryTypeRepository.save(accessoryType);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Accessory type with this name already exists');
      }
      throw error;
    }
  }

  async deleteAccessoryType(id: number): Promise<void> {
    const accessoryType = await this.findAccessoryTypeById(id);
    accessoryType.isActive = false;
    await this.accessoryTypeRepository.save(accessoryType);
  }

  // Size CRUD operations
  async createSize(createSizeDto: CreateSizeDto): Promise<Size> {
    try {
      const size = this.sizeRepository.create(createSizeDto);
      return await this.sizeRepository.save(size);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Size with this name already exists');
      }
      throw error;
    }
  }

  async findAllSizes(): Promise<Size[]> {
    return await this.sizeRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findSizeById(id: number): Promise<Size> {
    const size = await this.sizeRepository.findOne({ where: { id } });
    if (!size) {
      throw new NotFoundException(`Size with ID ${id} not found`);
    }
    return size;
  }

  async updateSize(id: number, updateSizeDto: UpdateSizeDto): Promise<Size> {
    const size = await this.findSizeById(id);
    try {
      Object.assign(size, updateSizeDto);
      return await this.sizeRepository.save(size);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Size with this name already exists');
      }
      throw error;
    }
  }

  async deleteSize(id: number): Promise<void> {
    const size = await this.findSizeById(id);
    size.isActive = false;
    await this.sizeRepository.save(size);
  }

  // Get all backend data for frontend
  async getAllBackendData() {
    const [colors, fabrics, accessoryTypes, sizes, fitTypes, sleeveTypes, patterns] = await Promise.all([
      this.findAllColors(),
      this.findAllFabrics(),
      this.findAllAccessoryTypes(),
      this.findAllSizes(),
      this.findAllFitTypes(),
      this.findAllSleeveTypes(),
      this.findAllPatterns(),
    ]);

    return {
      colors,
      fabrics,
      accessoryTypes,
      sizes,
      fitTypes,
      sleeveTypes,
      patterns,
    };
  }

  // Fit Type CRUD operations
  async createFitType(createFitTypeDto: CreateFitTypeDto): Promise<FitType> {
    try {
      const fitType = this.fitTypeRepository.create(createFitTypeDto);
      return await this.fitTypeRepository.save(fitType);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Fit type with this name already exists');
      }
      throw error;
    }
  }

  async findAllFitTypes(): Promise<FitType[]> {
    return await this.fitTypeRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findFitTypeById(id: number): Promise<FitType> {
    const fitType = await this.fitTypeRepository.findOne({ where: { id } });
    if (!fitType) {
      throw new NotFoundException(`Fit type with ID ${id} not found`);
    }
    return fitType;
  }

  async updateFitType(id: number, updateFitTypeDto: UpdateFitTypeDto): Promise<FitType> {
    const fitType = await this.findFitTypeById(id);
    try {
      Object.assign(fitType, updateFitTypeDto);
      return await this.fitTypeRepository.save(fitType);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Fit type with this name already exists');
      }
      throw error;
    }
  }

  async deleteFitType(id: number): Promise<void> {
    const fitType = await this.findFitTypeById(id);
    fitType.isActive = false;
    await this.fitTypeRepository.save(fitType);
  }

  async bulkCreateFitTypes(bulkCreateFitTypesDto: BulkCreateFitTypesDto): Promise<FitType[]> {
    const createdFitTypes: FitType[] = [];
    const errors: string[] = [];

    for (const fitTypeData of bulkCreateFitTypesDto.fitTypes) {
      try {
        const fitType = this.fitTypeRepository.create(fitTypeData);
        const savedFitType = await this.fitTypeRepository.save(fitType);
        createdFitTypes.push(savedFitType);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          errors.push(`Fit type "${fitTypeData.name}" already exists`);
        } else {
          errors.push(`Failed to create fit type "${fitTypeData.name}": ${error.message}`);
        }
      }
    }

    if (errors.length > 0) {
      throw new ConflictException({
        message: 'Some fit types could not be created',
        created: createdFitTypes,
        errors: errors
      });
    }

    return createdFitTypes;
  }

  // Sleeve Type CRUD operations
  async createSleeveType(createSleeveTypeDto: CreateSleeveTypeDto): Promise<SleeveType> {
    try {
      const sleeveType = this.sleeveTypeRepository.create(createSleeveTypeDto);
      return await this.sleeveTypeRepository.save(sleeveType);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Sleeve type with this name already exists');
      }
      throw error;
    }
  }

  async findAllSleeveTypes(): Promise<SleeveType[]> {
    return await this.sleeveTypeRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findSleeveTypeById(id: number): Promise<SleeveType> {
    const sleeveType = await this.sleeveTypeRepository.findOne({ where: { id } });
    if (!sleeveType) {
      throw new NotFoundException(`Sleeve type with ID ${id} not found`);
    }
    return sleeveType;
  }

  async updateSleeveType(id: number, updateSleeveTypeDto: UpdateSleeveTypeDto): Promise<SleeveType> {
    const sleeveType = await this.findSleeveTypeById(id);
    try {
      Object.assign(sleeveType, updateSleeveTypeDto);
      return await this.sleeveTypeRepository.save(sleeveType);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Sleeve type with this name already exists');
      }
      throw error;
    }
  }

  async deleteSleeveType(id: number): Promise<void> {
    const sleeveType = await this.findSleeveTypeById(id);
    sleeveType.isActive = false;
    await this.sleeveTypeRepository.save(sleeveType);
  }

  async bulkCreateSleeveTypes(bulkCreateSleeveTypesDto: BulkCreateSleeveTypesDto): Promise<SleeveType[]> {
    const createdSleeveTypes: SleeveType[] = [];
    const errors: string[] = [];

    for (const sleeveTypeData of bulkCreateSleeveTypesDto.sleeveTypes) {
      try {
        const sleeveType = this.sleeveTypeRepository.create(sleeveTypeData);
        const savedSleeveType = await this.sleeveTypeRepository.save(sleeveType);
        createdSleeveTypes.push(savedSleeveType);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          errors.push(`Sleeve type "${sleeveTypeData.name}" already exists`);
        } else {
          errors.push(`Failed to create sleeve type "${sleeveTypeData.name}": ${error.message}`);
        }
      }
    }

    if (errors.length > 0) {
      throw new ConflictException({
        message: 'Some sleeve types could not be created',
        created: createdSleeveTypes,
        errors: errors
      });
    }

    return createdSleeveTypes;
  }

  // Pattern CRUD operations
  async createPattern(createPatternDto: CreatePatternDto): Promise<Pattern> {
    try {
      const pattern = this.patternRepository.create(createPatternDto);
      return await this.patternRepository.save(pattern);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Pattern with this name already exists');
      }
      throw error;
    }
  }

  async findAllPatterns(): Promise<Pattern[]> {
    return await this.patternRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findPatternById(id: number): Promise<Pattern> {
    const pattern = await this.patternRepository.findOne({ where: { id } });
    if (!pattern) {
      throw new NotFoundException(`Pattern with ID ${id} not found`);
    }
    return pattern;
  }

  async updatePattern(id: number, updatePatternDto: UpdatePatternDto): Promise<Pattern> {
    const pattern = await this.findPatternById(id);
    try {
      Object.assign(pattern, updatePatternDto);
      return await this.patternRepository.save(pattern);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Pattern with this name already exists');
      }
      throw error;
    }
  }

  async deletePattern(id: number): Promise<void> {
    const pattern = await this.findPatternById(id);
    pattern.isActive = false;
    await this.patternRepository.save(pattern);
  }

  async bulkCreatePatterns(bulkCreatePatternsDto: BulkCreatePatternsDto): Promise<Pattern[]> {
    const createdPatterns: Pattern[] = [];
    const errors: string[] = [];

    for (const patternData of bulkCreatePatternsDto.patterns) {
      try {
        const pattern = this.patternRepository.create(patternData);
        const savedPattern = await this.patternRepository.save(pattern);
        createdPatterns.push(savedPattern);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          errors.push(`Pattern "${patternData.name}" already exists`);
        } else {
          errors.push(`Failed to create pattern "${patternData.name}": ${error.message}`);
        }
      }
    }

    if (errors.length > 0) {
      throw new ConflictException({
        message: 'Some patterns could not be created',
        created: createdPatterns,
        errors: errors
      });
    }

    return createdPatterns;
  }
} 