import { Injectable, NotFoundException } from '@nestjs/common';
import { BackendDataService } from '../../backend-data/backend-data.service';
import { Fabric, SleeveType, FitType, Pattern, Size } from '@/common/enums/product-type.enum';

@Injectable()
export class BackendDataMapperService {
  constructor(private readonly backendDataService: BackendDataService) {}

  /**
   * Map fabric ID to enum value
   */
  async mapFabricIdToEnum(fabricId: number): Promise<Fabric> {
    const fabric = await this.backendDataService.findFabricById(fabricId);
    
    // Map common fabric names to enum values
    const fabricName = fabric.name.toLowerCase();
    
    switch (fabricName) {
      case 'cotton':
        return Fabric.COTTON;
      case 'polyester':
        return Fabric.POLYESTER;
      case 'silk':
        return Fabric.SILK;
      case 'linen':
        return Fabric.LINEN;
      case 'denim':
        return Fabric.DENIM;
      default:
        // For unknown fabrics, default to cotton
        return Fabric.COTTON;
    }
  }

  /**
   * Map sleeve type ID to enum value
   */
  async mapSleeveTypeIdToEnum(sleeveTypeId: number): Promise<SleeveType> {
    const sleeveType = await this.backendDataService.findSleeveTypeById(sleeveTypeId);
    
    const sleeveTypeName = sleeveType.name.toLowerCase();
    
    switch (sleeveTypeName) {
      case 'long sleeve':
      case 'full sleeve':
      case 'full':
        return SleeveType.FULL;
      case 'short sleeve':
      case 'half sleeve':
      case 'half':
        return SleeveType.HALF;
      case 'sleeveless':
      case 'no sleeve':
        return SleeveType.SLEEVELESS;
      default:
        // Default to full sleeve
        return SleeveType.FULL;
    }
  }

  /**
   * Map fit type ID to enum value
   */
  async mapFitTypeIdToEnum(fitTypeId: number): Promise<FitType> {
    const fitType = await this.backendDataService.findFitTypeById(fitTypeId);
    
    const fitTypeName = fitType.name.toLowerCase();
    
    switch (fitTypeName) {
      case 'regular fit':
      case 'regular':
        return FitType.REGULAR;
      case 'slim fit':
      case 'slim':
        return FitType.SLIM;
      case 'oversized fit':
      case 'oversized':
      case 'loose fit':
      case 'loose':
        return FitType.OVERSIZED;
      default:
        // Default to regular fit
        return FitType.REGULAR;
    }
  }

  /**
   * Map pattern ID to enum value
   */
  async mapPatternIdToEnum(patternId: number): Promise<Pattern> {
    const pattern = await this.backendDataService.findPatternById(patternId);
    
    const patternName = pattern.name.toLowerCase();
    
    switch (patternName) {
      case 'solid':
      case 'plain':
        return Pattern.PLAIN;
      case 'printed':
      case 'floral':
      case 'geometric':
      case 'abstract':
        return Pattern.PRINTED;
      case 'striped':
      case 'stripes':
        return Pattern.STRIPED;
      case 'checked':
      case 'plaid':
      case 'checkered':
        return Pattern.CHECKED;
      default:
        // Default to plain
        return Pattern.PLAIN;
    }
  }

  /**
   * Map size IDs to enum values
   */
  async mapSizeIdsToEnums(sizeIds: number[]): Promise<Size[]> {
    const sizes = await Promise.all(
      sizeIds.map(id => this.backendDataService.findSizeById(id))
    );
    
    return sizes.map(size => {
      const sizeName = size.name.toUpperCase();
      
      switch (sizeName) {
        case 'XS':
          return Size.XS;
        case 'S':
          return Size.S;
        case 'M':
          return Size.M;
        case 'L':
          return Size.L;
        case 'XL':
          return Size.XL;
        case 'XXL':
          return Size.XXL;
        default:
          // For unknown sizes, try to match by name
          if (sizeName.includes('SMALL')) return Size.S;
          if (sizeName.includes('MEDIUM')) return Size.M;
          if (sizeName.includes('LARGE')) return Size.L;
          if (sizeName.includes('EXTRA')) return Size.XL;
          return Size.M; // Default to Medium
      }
    });
  }

  /**
   * Map color IDs to hex codes
   */
  async mapColorIdsToHexCodes(colorIds: number[]): Promise<string[]> {
    const colors = await Promise.all(
      colorIds.map(id => this.backendDataService.findColorById(id))
    );
    
    return colors.map(color => color.hexCode);
  }

  /**
   * Validate that all backend data IDs exist
   */
  async validateBackendDataIds(data: {
    fabricId?: number;
    sleeveTypeId?: number;
    fitTypeId?: number;
    patternId?: number;
    sizeIds?: number[];
    colorIds?: number[];
  }): Promise<void> {
    const validationPromises: Promise<any>[] = [];

    if (data.fabricId) {
      validationPromises.push(this.backendDataService.findFabricById(data.fabricId));
    }
    if (data.sleeveTypeId) {
      validationPromises.push(this.backendDataService.findSleeveTypeById(data.sleeveTypeId));
    }
    if (data.fitTypeId) {
      validationPromises.push(this.backendDataService.findFitTypeById(data.fitTypeId));
    }
    if (data.patternId) {
      validationPromises.push(this.backendDataService.findPatternById(data.patternId));
    }
    if (data.sizeIds) {
      data.sizeIds.forEach(id => {
        validationPromises.push(this.backendDataService.findSizeById(id));
      });
    }
    if (data.colorIds) {
      data.colorIds.forEach(id => {
        validationPromises.push(this.backendDataService.findColorById(id));
      });
    }

    try {
      await Promise.all(validationPromises);
    } catch (error) {
      throw new NotFoundException('One or more backend data IDs are invalid');
    }
  }
} 