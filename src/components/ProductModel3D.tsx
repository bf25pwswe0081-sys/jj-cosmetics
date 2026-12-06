import React, { forwardRef } from 'react';
import * as THREE from 'three';
import { ProductItem } from '../config/products';
import { ParametricProduct3D } from './ParametricProduct3D';

interface ProductModel3DProps {
  product: ProductItem;
  shadeHex?: string;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  simplified?: boolean;
}

/**
 * Delegates directly to the ParametricProduct3D factory.
 */
export const ProductModel3D = forwardRef<THREE.Group, ProductModel3DProps>(
  function ProductModel3D(props, ref) {
    return <ParametricProduct3D ref={ref} {...props} />;
  }
);
