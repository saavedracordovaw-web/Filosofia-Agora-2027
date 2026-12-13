import { config, collection, singleton, fields } from '@keystatic/core';
import { block } from '@keystatic/core/content-components';

// Todas las imágenes viven dentro del repositorio, así funcionan igual en GitHub y Vercel
const imagenes = { directory: 'public/img/articulos', publicPath: '/img/articulos/' };

export default config({
  storage: import.meta.env.DEV
    ? { kind: 'local' }
    : { kind: 'github', repo: 'saavedracordovaw-web/Filosofia-Agora-2027' },
  ui: { brand: { name: 'El Ágora del Pensamiento' } },
  collections: {
    articulos: collection({
      label: 'Publicaciones',
      slugField: 'title',
      path: 'content/articulos/*',
      format: { contentField: 'content' },
      entryLayout: 'content',
      columns: ['title', 'fecha'],
      schema: {
        title: fields.slug({ name: { label: 'Título' } }),
        subtitulo: fields.text({ label: 'Subtítulo' }),
        autor: fields.text({ label: 'Autor', description: 'Déjalo vacío para usar tu nombre.' }),
        resumen: fields.text({ label: 'Resumen o introducción', multiline: true }),
        categoria: fields.select({
          label: 'Categoría',
          defaultValue: 'filosofia',
          options: [
            { label: 'Filosofía', value: 'filosofia' },
            { label: 'Historia', value: 'historia' },
            { label: 'Sociología', value: 'sociologia' },
            { label: 'Filosofía política', value: 'filosofia-politica' },
            { label: 'Gestión Cultural', value: 'gestion-cultural' },
            { label: 'Reseñas', value: 'resenas' },
          ],
        }),
        subcategoria: fields.text({ label: 'Subcategoría' }),
        etiquetas: fields.array(fields.text({ label: 'Etiqueta' }), { label: 'Etiquetas', itemLabel: (p) => p.value }),
        fecha: fields.date({ label: 'Fecha de publicación', defaultValue: { kind: 'today' }, validation: { isRequired: true } }),
        portada: fields.image({ label: 'Imagen de portada', description: 'JPG o PNG horizontal, de menos de 1 MB.', ...imagenes }),
        portadaAlt: fields.text({ label: 'Texto alternativo de la portada', description: 'Describe la imagen para quien no puede verla.' }),
        libro: fields.object(
          {
            titulo: fields.text({ label: 'Título del libro' }),
            autor: fields.text({ label: 'Autor del libro' }),
            editorial: fields.text({ label: 'Editorial y año' }),
            portada: fields.image({ label: 'Portada del libro', ...imagenes }),
          },
          { label: 'Datos del libro (solo para Reseñas)' },
        ),
        destacado: fields.checkbox({ label: 'Destacar en la portada' }),
        borrador: fields.checkbox({ label: 'Estado: borrador (si lo marcas, NO se publica)' }),
        content: fields.markdoc({
          label: 'Texto',
          options: { image: imagenes },
          components: {
            figura: block({
              label: 'Imagen con pie',
              schema: {
                imagen: fields.image({ label: 'Imagen', ...imagenes, validation: { isRequired: true } }),
                alt: fields.text({ label: 'Texto alternativo', validation: { isRequired: true } }),
                pie: fields.text({ label: 'Pie de imagen (fuente o crédito)' }),
              },
            }),
          },
        }),
        bibliografia: fields.markdoc({ label: 'Bibliografía y referencias (APA 7)', options: { image: false, heading: false, table: false, codeBlock: false } }),
      },
    }),
  },
  singletons: {
    ajustes: singleton({
      label: 'Datos de la revista y del autor',
      path: 'content/ajustes/sitio',
      format: { data: 'json' },
      schema: {
        nombre: fields.text({ label: 'Nombre de la revista' }),
        lema: fields.text({ label: 'Subtítulo' }),
        firma: fields.text({ label: 'Nombre del autor en los artículos' }),
        cargo: fields.text({ label: 'Cargo' }),
        pie: fields.text({ label: 'Nombre en el pie de página' }),
        biografia: fields.text({ label: 'Sobre el autor', multiline: true }),
        foto: fields.image({ label: 'Foto del autor', directory: 'public/img', publicPath: '/img/' }),
        correo: fields.text({ label: 'Correo de contacto' }),
        redes: fields.array(
          fields.object({ nombre: fields.text({ label: 'Red' }), enlace: fields.url({ label: 'Enlace' }) }),
          { label: 'Redes sociales', itemLabel: (p) => p.fields.nombre.value },
        ),
      },
    }),
  },
});
