import React from 'react';
import { HomeTemplate } from '../components/Templates/HomeTemplate';

export const HomePage = ({
  productos,
  categorias,
  catalogLoading,
  catalogError,
}) => {
  return (
    <HomeTemplate
      productos={productos}
      categorias={categorias}
      catalogLoading={catalogLoading}
      catalogError={catalogError}
    />
  );
};