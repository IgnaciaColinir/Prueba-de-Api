const CatalogStatus = ({ loading, error }) => {
  if (loading) {
    return (
      <p className="catalog-status" role="status">
        Cargando catálogo…
      </p>
    );
  }

  if (error) {
    return (
      <p className="catalog-status" role="alert">
        No se pudo cargar el catálogo: {error}
      </p>
    );
  }

  return null;
};

export default CatalogStatus;
