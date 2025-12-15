"""
API Generator Utility

Generates boilerplate code for REST APIs following the platform's conventions.
Supports CRUD operations, validation, and OpenAPI documentation.
"""

import os
import sys
from pathlib import Path
from typing import Dict, List
import json


class APIGenerator:
    """Generates API boilerplate code"""
    
    def __init__(self, module_name: str, resource_name: str):
        self.module_name = module_name.lower()
        self.resource_name = resource_name.lower()
        self.resource_class = resource_name.capitalize()
        self.output_dir = Path(f'src/modules/{self.module_name}')
    
    def generate_controller(self) -> str:
        """Generate controller code"""
        return f"""/**
 * {self.resource_class} Controller
 * Handles HTTP requests for {self.resource_name} resources
 */

import {{ Request, Response, NextFunction }} from 'express';
import {{ {self.resource_class}Service }} from './{self.resource_name}.service';
import {{ Create{self.resource_class}Dto, Update{self.resource_class}Dto }} from './{self.resource_name}.dto';
import {{ validateDto }} from '../../common/validators';

export class {self.resource_class}Controller {{
  private service: {self.resource_class}Service;

  constructor() {{
    this.service = new {self.resource_class}Service();
  }}

  /**
   * Get all {self.resource_name}s
   * GET /api/v1/{self.resource_name}s
   */
  async getAll(req: Request, res: Response, next: NextFunction) {{
    try {{
      const {{ page = 1, limit = 20, ...filters }} = req.query;
      const result = await this.service.findAll({{
        page: Number(page),
        limit: Number(limit),
        filters
      }});
      
      res.json({{
        success: true,
        data: result.data,
        pagination: {{
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages
        }}
      }});
    }} catch (error) {{
      next(error);
    }}
  }}

  /**
   * Get {self.resource_name} by ID
   * GET /api/v1/{self.resource_name}s/:id
   */
  async getById(req: Request, res: Response, next: NextFunction) {{
    try {{
      const {{ id }} = req.params;
      const {self.resource_name} = await this.service.findById(id);
      
      if (!{self.resource_name}) {{
        return res.status(404).json({{
          success: false,
          error: '{self.resource_class} not found'
        }});
      }}
      
      res.json({{
        success: true,
        data: {self.resource_name}
      }});
    }} catch (error) {{
      next(error);
    }}
  }}

  /**
   * Create new {self.resource_name}
   * POST /api/v1/{self.resource_name}s
   */
  async create(req: Request, res: Response, next: NextFunction) {{
    try {{
      const dto = await validateDto(Create{self.resource_class}Dto, req.body);
      const {self.resource_name} = await this.service.create(dto, req.user);
      
      res.status(201).json({{
        success: true,
        data: {self.resource_name}
      }});
    }} catch (error) {{
      next(error);
    }}
  }}

  /**
   * Update {self.resource_name}
   * PUT /api/v1/{self.resource_name}s/:id
   */
  async update(req: Request, res: Response, next: NextFunction) {{
    try {{
      const {{ id }} = req.params;
      const dto = await validateDto(Update{self.resource_class}Dto, req.body);
      const {self.resource_name} = await this.service.update(id, dto, req.user);
      
      if (!{self.resource_name}) {{
        return res.status(404).json({{
          success: false,
          error: '{self.resource_class} not found'
        }});
      }}
      
      res.json({{
        success: true,
        data: {self.resource_name}
      }});
    }} catch (error) {{
      next(error);
    }}
  }}

  /**
   * Delete {self.resource_name}
   * DELETE /api/v1/{self.resource_name}s/:id
   */
  async delete(req: Request, res: Response, next: NextFunction) {{
    try {{
      const {{ id }} = req.params;
      await this.service.delete(id, req.user);
      
      res.status(204).send();
    }} catch (error) {{
      next(error);
    }}
  }}
}}
"""
    
    def generate_service(self) -> str:
        """Generate service code"""
        return f"""/**
 * {self.resource_class} Service
 * Business logic for {self.resource_name} operations
 */

import {{ {self.resource_class}Repository }} from './{self.resource_name}.repository';
import {{ Create{self.resource_class}Dto, Update{self.resource_class}Dto }} from './{self.resource_name}.dto';
import {{ {self.resource_class} }} from './{self.resource_name}.entity';
import {{ User }} from '../auth/user.entity';

export class {self.resource_class}Service {{
  private repository: {self.resource_class}Repository;

  constructor() {{
    this.repository = new {self.resource_class}Repository();
  }}

  async findAll(options: {{ page: number; limit: number; filters: any }}) {{
    const {{ page, limit, filters }} = options;
    const offset = (page - 1) * limit;
    
    const [data, total] = await this.repository.findAndCount({{
      where: this.buildFilters(filters),
      skip: offset,
      take: limit,
      order: {{ createdAt: 'DESC' }}
    }});
    
    return {{
      data,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }};
  }}

  async findById(id: string): Promise<{self.resource_class} | null> {{
    return this.repository.findOne({{ where: {{ id }} }});
  }}

  async create(dto: Create{self.resource_class}Dto, user: User): Promise<{self.resource_class}> {{
    const {self.resource_name} = this.repository.create({{
      ...dto,
      organizationId: user.organizationId,
      createdBy: user.id
    }});
    
    return this.repository.save({self.resource_name});
  }}

  async update(id: string, dto: Update{self.resource_class}Dto, user: User): Promise<{self.resource_class} | null> {{
    const {self.resource_name} = await this.findById(id);
    
    if (!{self.resource_name}) {{
      return null;
    }}
    
    // Check authorization
    if ({self.resource_name}.organizationId !== user.organizationId) {{
      throw new Error('Unauthorized');
    }}
    
    Object.assign({self.resource_name}, dto);
    {self.resource_name}.updatedBy = user.id;
    
    return this.repository.save({self.resource_name});
  }}

  async delete(id: string, user: User): Promise<void> {{
    const {self.resource_name} = await this.findById(id);
    
    if (!{self.resource_name}) {{
      throw new Error('{self.resource_class} not found');
    }}
    
    // Check authorization
    if ({self.resource_name}.organizationId !== user.organizationId) {{
      throw new Error('Unauthorized');
    }}
    
    await this.repository.delete(id);
  }}

  private buildFilters(filters: any): any {{
    // Implement filter logic based on your requirements
    return filters;
  }}
}}
"""
    
    def generate_routes(self) -> str:
        """Generate route definitions"""
        return f"""/**
 * {self.resource_class} Routes
 * API endpoints for {self.resource_name} resources
 */

import {{ Router }} from 'express';
import {{ {self.resource_class}Controller }} from './{self.resource_name}.controller';
import {{ authenticate, authorize }} from '../../middleware/auth';
import {{ rateLimiter }} from '../../middleware/rate-limit';

const router = Router();
const controller = new {self.resource_class}Controller();

/**
 * @swagger
 * /api/v1/{self.resource_name}s:
 *   get:
 *     summary: Get all {self.resource_name}s
 *     tags: [{self.resource_class}]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Items per page
 *     responses:
 *       200:
 *         description: Success
 */
router.get(
  '/',
  authenticate,
  rateLimiter,
  controller.getAll.bind(controller)
);

/**
 * @swagger
 * /api/v1/{self.resource_name}s/{{id}}:
 *   get:
 *     summary: Get {self.resource_name} by ID
 *     tags: [{self.resource_class}]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 *       404:
 *         description: Not found
 */
router.get(
  '/:id',
  authenticate,
  controller.getById.bind(controller)
);

/**
 * @swagger
 * /api/v1/{self.resource_name}s:
 *   post:
 *     summary: Create new {self.resource_name}
 *     tags: [{self.resource_class}]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Create{self.resource_class}Dto'
 *     responses:
 *       201:
 *         description: Created
 */
router.post(
  '/',
  authenticate,
  authorize(['admin', 'manager']),
  controller.create.bind(controller)
);

/**
 * @swagger
 * /api/v1/{self.resource_name}s/{{id}}:
 *   put:
 *     summary: Update {self.resource_name}
 *     tags: [{self.resource_class}]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Update{self.resource_class}Dto'
 *     responses:
 *       200:
 *         description: Success
 *       404:
 *         description: Not found
 */
router.put(
  '/:id',
  authenticate,
  authorize(['admin', 'manager']),
  controller.update.bind(controller)
);

/**
 * @swagger
 * /api/v1/{self.resource_name}s/{{id}}:
 *   delete:
 *     summary: Delete {self.resource_name}
 *     tags: [{self.resource_class}]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Deleted
 *       404:
 *         description: Not found
 */
router.delete(
  '/:id',
  authenticate,
  authorize(['admin']),
  controller.delete.bind(controller)
);

export default router;
"""
    
    def generate_all(self) -> None:
        """Generate all API files"""
        print(f"Generating API boilerplate for {self.resource_class}...")
        print(f"Module: {self.module_name}")
        print(f"Output directory: {self.output_dir}")
        print()
        
        # Create output directory
        self.output_dir.mkdir(parents=True, exist_ok=True)
        
        # Generate files
        files = {
            f'{self.resource_name}.controller.ts': self.generate_controller(),
            f'{self.resource_name}.service.ts': self.generate_service(),
            f'{self.resource_name}.routes.ts': self.generate_routes(),
        }
        
        for filename, content in files.items():
            filepath = self.output_dir / filename
            with open(filepath, 'w') as f:
                f.write(content)
            print(f"✓ Generated: {filepath}")
        
        print()
        print("✅ API boilerplate generated successfully!")
        print()
        print("Next steps:")
        print(f"1. Implement {self.resource_name}.entity.ts (database entity)")
        print(f"2. Implement {self.resource_name}.repository.ts (data access)")
        print(f"3. Implement {self.resource_name}.dto.ts (validation schemas)")
        print(f"4. Add routes to main router")
        print(f"5. Write tests")


def main():
    """Main entry point"""
    if len(sys.argv) < 3:
        print("Usage: python api_generator.py <module_name> <resource_name>")
        print("Example: python api_generator.py fleet vehicle")
        sys.exit(1)
    
    module_name = sys.argv[1]
    resource_name = sys.argv[2]
    
    generator = APIGenerator(module_name, resource_name)
    generator.generate_all()


if __name__ == '__main__':
    main()
