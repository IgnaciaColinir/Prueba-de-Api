import React from 'react';
import { ShopTemplate } from '../components/Templates/ShopTemplate';

export const ShopPage = ({
  todosLosProductos,
  catalogLoading,
  catalogError,
}) => {
  return (
    <ShopTemplate
      todosLosProductos={todosLosProductos}
      catalogLoading={catalogLoading}
      catalogError={catalogError}
    />
  );
};
