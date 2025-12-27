import { Injectable } from '@nestjs/common';
import type { Product } from '../types/products.types';
import type { Variant } from '../types/variants.types';
import { ICommand } from '@nestjs/cqrs';

export class CreateProductCommand implements ICommand {
  constructor(
    public readonly product: Product,
    public readonly variants: Variant[],
  ) {}
}
